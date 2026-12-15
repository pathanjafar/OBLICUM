// Isolated Web Worker sandbox for simulated Node.js execution.
importScripts('vendor/acorn/acorn.js', 'code-recorder.js', 'node-runner.js');

(function shadowWorkerNetworkApis() {
  const blocked = createBlockedNetworkApis();
  for (const name of ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource']) {
    try {
      Object.defineProperty(self, name, {
        value: blocked[name],
        writable: false,
        configurable: true
      });
    } catch {
      try { self[name] = blocked[name]; } catch {}
    }
  }
})();

let activeHttpSession = null;

self.onmessage = async ({ data }) => {
  try {
    const req = data || {};
    if (req.action === 'request' && req.request) {
      if (!activeHttpSession || activeHttpSession.source !== req.source) {
        activeHttpSession = null;
        const boot = await bootNodeRuntimeSession(req.source || '', {
          files: req.files,
          env: req.env,
          argv: req.argv,
          pathMode: req.pathMode,
          execTimeoutMs: req.execTimeoutMs ?? 3000
        });
        if (boot.error || !boot.runtime) {
          self.postMessage({
            result: undefined,
            responses: [],
            logs: boot.runtime ? [...boot.runtime.logs] : [],
            files: boot.runtime ? { ...boot.runtime.files } : {},
            error: boot.error || 'Could not start Node.js server.',
            line: boot.line || 1
          });
          return;
        }
        activeHttpSession = { source: req.source, runtime: boot.runtime };
      }
      const res = await activeHttpSession.runtime.invokeRequest(
        req.request.method,
        req.request.url,
        {
          headers: req.request.headers,
          body: req.request.body,
          timeoutMs: req.request.timeoutMs ?? 400
        }
      );
      self.postMessage({
        result: undefined,
        responses: [res],
        logs: [...activeHttpSession.runtime.logs],
        files: { ...activeHttpSession.runtime.files },
        prisma: activeHttpSession.runtime._snapshotPrisma(),
        error: res.error,
        line: undefined
      });
      return;
    }

    activeHttpSession = null;
    const reply = await executeNodeModule(req.source || '', req.testCase || null, {
      files: req.files,
      env: req.env,
      argv: req.argv,
      pathMode: req.pathMode,
      timeoutMs: req.timeoutMs,
      execTimeoutMs: req.execTimeoutMs,
      trace: Boolean(req.trace),
      onTrace: batch => self.postMessage({ trace: batch })
    });
    self.postMessage(reply);
  } catch (err) {
    self.postMessage({
      result: undefined,
      responses: [],
      logs: [],
      files: {},
      error: String(err?.message || err),
      line: 1
    });
  }
};
