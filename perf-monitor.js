// Performance monitor: opt-in diagnostics for overlays that lag or disconnect.
// index.js starts it when the server runs with --perf (or F1TV_PERF=1).
//
// Every REPORT_MS it prints a status block (also written to logs/perf-<time>.log):
// one line for the server, then one per connected page (each socket.io connection),
// showing what the server sends it, what is still waiting to go out, how long the page
// takes to answer an echo sent through that same connection (so a backlog shows up
// there), and what the page reports about its own load (public/utils/perf-probe.js).

const fs = require('fs');
const path = require('path');
const { monitorEventLoopDelay } = require('perf_hooks');

const REPORT_MS = 10_000;          // status block interval (pages report on the same cycle)
const ECHO_MS = 2_000;             // how often each page gets an echo
const MAX_PENDING_ECHOES = 100;    // pages without the probe never answer; don't grow forever

const LEGEND = `Columns:
  Link      websocket = normal; polling = fallback transport, far slower at this data rate
  Sent/s    messages / MB the server sent to this connection in the last interval
  Recv/s    f1_data packets the page actually processed (from the page) - lower than Sent/s = falling behind
  Queue     packets the server holds for this connection that haven't gone out yet (+ KB in the socket)
  Echo      round trip of a small message sent through the same connection; ">12s" = no answer for 12s yet
  Handler   ms per second the page spent in its own f1_data code (max single call in brackets)
  Busy      share of time the page's main thread was blocked by long tasks (parsing + handlers + rendering)
  Stall     longest delay of a 250 ms timer on the page (hidden pages are throttled to ~1 s)
  Heap      page JS memory (MB) - steady growth over time points to a leak
  Pages without the probe (debug/custom pages) only show the server-side columns.
`;

function start(io, rootDir) {
    const logDir = path.join(rootDir, 'logs');
    fs.mkdirSync(logDir, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const logPath = path.join(logDir, `perf-${stamp}.log`);
    const logStream = fs.createWriteStream(logPath, { flags: 'a' });

    const time = () => new Date().toLocaleTimeString();
    const log = (text, toConsole = true) => {
        if (toConsole) console.log(text);
        logStream.write(text + '\n');
    };

    log(`[perf] Performance mode on - a status block every ${REPORT_MS / 1000}s, also saved to ${path.relative(rootDir, logPath)}`);
    logStream.write(LEGEND + '\n');

    // The histogram records the whole timer period, so the 20 ms resolution is taken off again
    const LOOP_RESOLUTION_MS = 20;
    const loopDelay = monitorEventLoopDelay({ resolution: LOOP_RESOLUTION_MS });
    const lag = (ns) => `${Math.max(0, ns / 1e6 - LOOP_RESOLUTION_MS).toFixed(1)} ms`;
    loopDelay.enable();

    const pages = new Map();   // socket.id -> state

    io.on('connection', (socket) => {
        const conn = socket.conn;
        const page = {
            socket, name: 'Unknown', connectedAt: Date.now(),
            msgs: 0, bytes: 0,
            pendingEchoes: [], lastEcho: null,
            report: null, hasProbe: false,
            lastQueue: '0'   // sampled every echo; the buffer is already emptied when 'disconnect' fires
        };
        pages.set(socket.id, page);

        conn.on('packetCreate', (packet) => {
            if (packet.type !== 'message') return;
            page.msgs++;
            const data = packet.data;
            page.bytes += typeof data === 'string' ? data.length : (data && data.byteLength) || 0;
        });

        socket.on('identify', (name) => {
            page.name = String(name).slice(0, 48);
            const packets = socket.handshake.auth && socket.handshake.auth.packets;
            const subscribed = Array.isArray(packets) ? `packets ${packets.join(',') || 'none'}` : 'all packets';
            log(`[perf ${time()}] connected: ${page.name} (${conn.transport.name}, ${subscribed})`, false);
        });
        conn.on('upgrade', (transport) => log(`[perf ${time()}] ${page.name}: upgraded to ${transport.name}`, false));

        socket.on('perf_echo_reply', (sentAt) => {
            if (typeof sentAt !== 'number') return;
            page.hasProbe = true;
            page.lastEcho = Date.now() - sentAt;
            page.pendingEchoes = page.pendingEchoes.filter(t => t > sentAt);
        });

        socket.on('perf_report', (report) => {
            if (!report || typeof report !== 'object') return;
            page.hasProbe = true;
            page.report = report;
        });

        socket.on('disconnect', (reason) => {
            log(`[perf ${time()}] ${page.name} disconnected (${reason}) - last seen: queue ${page.lastQueue}, echo ${echoText(page)}`);
            pages.delete(socket.id);
        });

        socket.emit('perf_mode', { reportMs: REPORT_MS });
    });

    setInterval(() => {
        const now = Date.now();
        for (const page of pages.values()) {
            page.pendingEchoes.push(now);
            if (page.pendingEchoes.length > MAX_PENDING_ECHOES) page.pendingEchoes.shift();
            page.socket.emit('perf_echo', now);
            page.lastQueue = queueText(page);
        }
    }, ECHO_MS);

    let lastReport = Date.now();
    setInterval(() => {
        const now = Date.now();
        const secs = (now - lastReport) / 1000;
        lastReport = now;

        const mem = process.memoryUsage();
        let totalBytes = 0;
        for (const page of pages.values()) totalBytes += page.bytes;

        const lines = [];
        lines.push(`[perf ${time()}] Server: event loop lag p99 ${lag(loopDelay.percentile(99))} / max ${lag(loopDelay.max)}`
            + ` | memory ${mb(mem.rss)} MB (heap ${mb(mem.heapUsed)} MB)`
            + ` | ${pages.size} connections, ${(totalBytes / secs / 1048576).toFixed(1)} MB/s sent in total`);
        loopDelay.reset();

        lines.push('  ' + [
            pad('Page', 42), pad('Link', 9), padL('Sent/s', 14), padL('Recv/s', 7), padL('Queue', 12),
            padL('Echo', 7), padL('Handler', 12), padL('Busy', 5), padL('Stall', 7), padL('Heap', 5), ' Up'
        ].join(' '));

        const sorted = [...pages.values()].sort((a, b) => a.name.localeCompare(b.name));
        for (const page of sorted) {
            const r = page.hasProbe ? page.report : null;
            const span = r && r.spanMs > 0 ? r.spanMs / 1000 : null;
            lines.push('  ' + [
                pad(page.name, 42),
                pad(page.socket.conn.transport.name, 9),
                padL(`${Math.round(page.msgs / secs)} / ${(page.bytes / secs / 1048576).toFixed(2)}`, 14),
                padL(r && span ? Math.round(r.recv / span) : '-', 7),
                padL(queueText(page), 12),
                padL(echoText(page), 7),
                padL(r && span ? `${Math.round(r.handlerMs / span)} (${r.handlerMax})` : '-', 12),
                padL(r && span ? `${Math.min(100, Math.round(r.longTaskMs / (span * 10)))}%` : '-', 5),
                padL(r ? `${r.maxStall}${r.hidden ? 'H' : ''}` : '-', 7),
                padL(r && r.heapMB != null ? r.heapMB : '-', 5),
                ' ' + duration(now - page.connectedAt)
            ].join(' '));
            page.msgs = 0;
            page.bytes = 0;
        }
        log(lines.join('\n'));
    }, REPORT_MS);
}

// Packets waiting in engine.io's buffer (+ bytes waiting in the websocket itself)
function queueText(page) {
    const conn = page.socket.conn;
    const packets = conn.writeBuffer ? conn.writeBuffer.length : 0;
    const wsBytes = conn.transport && conn.transport.socket ? conn.transport.socket.bufferedAmount || 0 : 0;
    return wsBytes > 0 ? `${packets}+${Math.round(wsBytes / 1024)}KB` : String(packets);
}

function echoText(page) {
    if (!page.hasProbe) return '-';
    const waiting = page.pendingEchoes.length ? Date.now() - page.pendingEchoes[0] : 0;
    if (waiting > ECHO_MS * 1.5) return `>${Math.round(waiting / 1000)}s`;
    return page.lastEcho == null ? '?' : `${page.lastEcho}ms`;
}

const mb = (bytes) => Math.round(bytes / 1048576);
const pad = (v, n) => String(v).slice(0, n).padEnd(n);
const padL = (v, n) => String(v).padStart(n);
function duration(msTotal) {
    const s = Math.floor(msTotal / 1000);
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    return h ? `${h}h${String(m).padStart(2, '0')}m` : `${m}m${String(sec).padStart(2, '0')}s`;
}

module.exports = { start };
