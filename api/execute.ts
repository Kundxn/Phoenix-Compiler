import { handleExecute, sendJson } from '../server/executeHandler.js';

export default async function handler(req: any, res: any) {
  try {
    if (req.method !== 'POST') {
      return sendJson(res, 405, {
        output: '',
        error: 'Method not allowed. Use POST.',
        executionTime: '0ms',
        status: 'ERROR',
        exitCode: 1,
      });
    }
    return await handleExecute(req, res);
  } catch (err: any) {
    return sendJson(res, 500, {
      output: '',
      error: err?.message || 'Execution error occurred.',
      executionTime: '0ms',
      status: 'ERROR',
      exitCode: 1,
    });
  }
}
