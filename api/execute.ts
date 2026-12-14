import { handleExecute, sendJson } from '../server/handlers';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, {
      output: '',
      error: 'Method not allowed. Use POST.',
      executionTime: '0ms',
      status: 'ERROR',
      exitCode: 1,
    });
  }
  return handleExecute(req, res);
}
