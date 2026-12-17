import { createLoginWorker } from '@schizoterminal/worker-base/src/createSimpleWorker';
import { RisitasNewsWebSocket } from './RisitasNewsWebSocket';

createLoginWorker(RisitasNewsWebSocket);

export default null;
