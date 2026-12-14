import { handleHealth } from '../server/handlers';

export default function handler(req: any, res: any) {
  return handleHealth(req, res);
}
