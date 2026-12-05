# F1TV-HUD Run Script
# Starts the application using the standalone Node.js runtime installed by install.ps1.
#
# TIP: To run this without opening a terminal, double-click run.bat instead.

$RUNTIME_DIR = Join-Path $PSScriptRoot "runtime"
$NodeExe     = Join-Path $RUNTIME_DIR "node.exe"

# ── Check runtime is present ──────────────────────────────────────────────────
if (-not (Test-Path $NodeExe)) {
    Write-Host "Node.js runtime not found. Please run install.ps1 first."
    Write-Host ""
    Write-Host "  Right-click install.ps1 and choose 'Run with PowerShell'"
    Write-Host ""
    Read-Host "Press Enter to exit"
    exit 1
}

# Prepend the bundled runtime to PATH so anything that falls back to a bare
# "node"/"npm" lookup (e.g. npm-generated .cmd shims in node_modules\.bin)
# resolves to it, for users without a separate system-wide Node.js install.
$env:PATH = "$RUNTIME_DIR;$env:PATH"

# ── Start the application ────────────────────────────────────────────────────
# Extra arguments are passed on to the server, e.g. "run.bat --perf" for performance mode
& $NodeExe (Join-Path $PSScriptRoot "index.js") @args
