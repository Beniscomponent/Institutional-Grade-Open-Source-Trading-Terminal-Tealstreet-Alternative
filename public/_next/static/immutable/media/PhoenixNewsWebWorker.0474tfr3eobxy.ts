import { createLoginWorker } from '@schizoterminal/worker-base/src/createSimpleWorker';
import { PhoenixNewsWebSocket } from './PhoenixNewsWebSocket';

createLoginWorker(PhoenixNewsWebSocket);

export default null;
