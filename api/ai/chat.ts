import { handleAiChat } from '../../server/aiHandler.js';
import { sendJson } from '../../server/executeHandler.js';

export default async function handler(req: any, res: any) {
  try {
    if (req.method !== 'POST') {
      return sendJson(res, 405, {
        success: false,
        error: 'Method not allowed. Use POST.',
      });
    }
    return await handleAiChat(req, res);
  } catch (err: any) {
    if (!res.headersSent) {
      return sendJson(res, 500, {
        success: false,
        error: err?.message || 'AI chat failed.',
      });
    }
    res.end();
  }
}
