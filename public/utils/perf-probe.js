/*
 * Performance probe: the page-side half of the server's --perf mode (see perf-monitor.js).
 *
 * Load it right after /socket.io/socket.io.js and before any script that calls io(). It
 * stays passive until the server says perf mode is on ('perf_mode'); then, for every
 * socket.io connection the page opens, it:
 *   - answers the server's 'perf_echo' at once. The echo travels through the same
 *     connection as the telemetry, so its round trip shows how far behind the page is.
 *   - sends a 'perf_report' every few seconds: packets received, time spent in the
 *     page's own f1_data handlers, long tasks (main thread blocked for 50 ms or more),
 *     the longest stall of a 250 ms timer, page visibility and JS heap size.
 *
 * The only cost while perf mode is off: two performance.now() calls per f1_data handler call.
 */
(function () {
    if (typeof window.io !== 'function' || !window.io.Socket) return;

    const proto = window.io.Socket.prototype;
    const originalOn = proto.on;
    const attached = new WeakSet();
    const reporters = new Set();   // one per socket, once perf mode is on
    const DEFAULT_REPORT_MS = 10000;   // same as REPORT_MS in perf-monitor.js

    // Page-wide samplers (main thread stalls + long tasks), started on the first 'perf_mode'
    let samplersStarted = false;
    function startSamplers() {
        if (samplersStarted) return;
        samplersStarted = true;

        const TICK_MS = 250;
        let last = performance.now();
        setInterval(() => {
            const now = performance.now();
            const stall = now - last - TICK_MS;
            last = now;
            for (const r of reporters) if (stall > r.maxStall) r.maxStall = stall;
        }, TICK_MS);

        try {
            new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    for (const r of reporters) { r.longTaskMs += entry.duration; r.longTasks++; }
                }
            }).observe({ type: 'longtask', buffered: false });
        } catch (e) { /* longtask not supported: those columns stay 0 */ }
    }

    function attach(socket) {
        if (attached.has(socket)) return;
        attached.add(socket);

        // Per-socket counters; f1_data handler time is added by the wrapped listeners below
        const counters = { recv: 0, handlerMs: 0, handlerMax: 0 };
        socket.__perfCounters = counters;
        socket.onAny((event) => { if (event === 'f1_data') counters.recv++; });

        let reporter = null;
        function startReporting(reportMs) {
            if (reporter) return;   // already reporting (perf_mode is resent on every reconnect)
            startSamplers();
            reporter = { since: performance.now(), maxStall: 0, longTaskMs: 0, longTasks: 0 };
            reporters.add(reporter);
            setInterval(() => {
                const now = performance.now();
                if (socket.connected) {
                    socket.emit('perf_report', {
                        spanMs: Math.round(now - reporter.since),
                        recv: counters.recv,
                        handlerMs: Math.round(counters.handlerMs),
                        handlerMax: Math.round(counters.handlerMax),
                        longTaskMs: Math.round(reporter.longTaskMs),
                        longTasks: reporter.longTasks,
                        maxStall: Math.round(Math.max(0, reporter.maxStall)),
                        hidden: document.visibilityState === 'hidden',
                        heapMB: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null
                    });
                }
                counters.recv = 0; counters.handlerMs = 0; counters.handlerMax = 0;
                reporter.since = now; reporter.maxStall = 0; reporter.longTaskMs = 0; reporter.longTasks = 0;
            }, Math.max(1000, Number(reportMs) || DEFAULT_REPORT_MS));
        }

        originalOn.call(socket, 'perf_mode', (cfg) => startReporting(cfg && cfg.reportMs));

        // Echoes only come in perf mode, so one also starts reporting, in case 'perf_mode'
        // arrived before this socket had any listener
        originalOn.call(socket, 'perf_echo', (sentAt) => {
            if (socket.connected) socket.emit('perf_echo_reply', sentAt);
            startReporting(DEFAULT_REPORT_MS);
        });
    }

    // Every page registers at least one listener on its socket, so this catches them all
    proto.on = function (event, listener) {
        attach(this);
        if (event === 'f1_data' && typeof listener === 'function') {
            const counters = this.__perfCounters;
            const timed = function () {
                const start = performance.now();
                try {
                    return listener.apply(this, arguments);
                } finally {
                    const ms = performance.now() - start;
                    counters.handlerMs += ms;
                    if (ms > counters.handlerMax) counters.handlerMax = ms;
                }
            };
            return originalOn.call(this, event, timed);
        }
        return originalOn.call(this, event, listener);
    };
})();
