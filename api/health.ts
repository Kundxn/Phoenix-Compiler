import { handleHealth, sendJson } from '../server/executeHandler.js';

export default async function handler(req: any, res: any) {
  try {
    return await handleHealth(req, res);
  } catch (err: any) {
    return sendJson(res, 500, {
      status: 'ERROR',
      error: err?.message || 'Health check failed',
    });
  }
}
