import { handleAiAnalyze, sendJson } from '../../server/handlers';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, {
      success: false,
      error: 'Method not allowed. Use POST.',
    });
  }
  return handleAiAnalyze(req, res);
}
