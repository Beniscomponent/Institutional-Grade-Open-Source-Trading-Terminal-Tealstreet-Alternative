import { createLoginWorker } from '@schizoterminal/worker-base/src/createSimpleWorker';

import { TealNewsWebSocket } from './TealNewsWebSocket';

createLoginWorker(TealNewsWebSocket);

export default null;
