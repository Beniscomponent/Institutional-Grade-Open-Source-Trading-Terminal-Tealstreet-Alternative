// Composition root for the safe-cex store webworker.
//
// safe-cex's worker can run CLI trading commands but deliberately does NOT
// depend on the CLI command layer (cli-core) — that would create a dependency
// cycle. Instead the worker exposes a CommandExecutor port and the app wires in
// the cli-core-backed implementation here, at worker startup.
//
// `registerCommandExecutor` runs during initial worker-script evaluation —
// before any `exec` message is dispatched — so safe-cex's CommandHandler sees
// the executor. `store.webworker` self-bootstraps on import in a real
// Worker/SharedWorker context; on the main thread (WorkerShim) it does not, and
// the shim invokes the re-exported `default` (its `start`) instead.
import '@schizoterminal/safe-cex/src/transport/registerSchizoTerminalTransport';
import '../../snapshot/registerSnapshotPostprocessor';
import { workerCommandExecutor } from '@schizoterminal/cli-core/src/worker-host/router';
import { setWsRelayEnabled } from '@schizoterminal/safe-cex/src/transport/schizoterminal/wsRelay';
import { registerCommandExecutor } from '@schizoterminal/safe-cex/src/webworker/commandExecutor';
import start, { registerWorkerConfigHandler } from '@schizoterminal/safe-cex/src/webworker/store.webworker';

registerCommandExecutor(workerCommandExecutor);
registerWorkerConfigHandler((cfg) => {
  if ('wsRelayEnabled' in cfg) setWsRelayEnabled(cfg.wsRelayEnabled === true);
});

export default start;
