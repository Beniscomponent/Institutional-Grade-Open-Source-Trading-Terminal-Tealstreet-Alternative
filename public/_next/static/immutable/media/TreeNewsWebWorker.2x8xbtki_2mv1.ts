import { createLoginWorker } from '@schizoterminal/worker-base/src/createSimpleWorker';
import { TreeNewsWebSocket } from './TreeNewsWebSocket';

createLoginWorker(TreeNewsWebSocket);

export default null;
