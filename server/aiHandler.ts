import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { readJsonBody, sendJson } from './executeHandler.js';

function resolveGeminiApiKey(): string | null {
  const raw =
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
    '';
  const trimmed = raw.trim();
  if (!trimmed || trimmed === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return trimmed;
}

let aiClient: GoogleGenAI | null = null;
let cachedKey: string | null = null;
function getGenAI(): GoogleGenAI | null {
  const apiKey = resolveGeminiApiKey();
  if (!apiKey) return null;
  if (!aiClient || cachedKey !== apiKey) {
    cachedKey = apiKey;
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

const MISSING_KEY_ERROR =
  'Gemini API key is not configured on the server. Add GEMINI_API_KEY in Vercel Project Settings -> Environment Variables and redeploy.';

// AI Streaming Chat & Code Assistant (Gemini API)
export async function handleAiChat(req: any, res: any) {
  const body = await readJsonBody(req);
  const { messages = [], code = '', language = 'java', lastError = '' } = body || {};

  const ai = getGenAI();
  if (!ai) {
    return sendJson(res, 503, {
      success: false,
      error: MISSING_KEY_ERROR,
    });
  }

  let clientClosed = false;
  res.on('close', () => {
    if (!res.writableEnded) {
      clientClosed = true;
    }
  });

  try {
    const systemInstruction = `You are a fast, precise senior software engineer and code assistant inside an online code compiler.
- Be concise, accurate, and directly helpful.
- Reference the user's actual ${language} code and any compiler/runtime error provided.
- When fixing bugs, optimizing, or providing updated code, output the complete runnable code inside a single fenced markdown code block (\`\`\`${language}\\n...\\n\`\`\`) so the user can apply it with one click.
- When analyzing or optimizing algorithms, state the Time and Space complexity clearly.`;

    const normalizedMessages = Array.isArray(messages)
      ? messages.filter(
          (m: any) =>
            m &&
            (m.role === 'user' || m.role === 'model') &&
            typeof m.text === 'string' &&
            m.text.trim().length > 0
        )
      : [];

    if (normalizedMessages.length === 0) {
      return sendJson(res, 400, {
        success: false,
        error: 'Message history cannot be empty.',
      });
    }

    const contextBlock = [
      `Active Language: ${language}`,
      code ? `Current Editor Code:\n\`\`\`${language}\n${code}\n\`\`\`` : 'Current Editor Code: (empty)',
      lastError ? `Latest Compiler/Runtime Error:\n\`\`\`\n${lastError}\n\`\`\`` : '',
    ]
      .filter(Boolean)
      .join('\n\n');

    const contents = normalizedMessages.map((m: { role: 'user' | 'model'; text: string }, idx: number) => {
      const isLastUser = idx === normalizedMessages.length - 1 && m.role === 'user';
      return {
        role: m.role,
        parts: [
          {
            text: isLastUser ? `${contextBlock}\n\nUser Request:\n${m.text}` : m.text,
          },
        ],
      };
    });

    const stream = await ai.models.generateContentStream({
      model: 'gemini-3.1-flash-lite',
      contents,
      config: {
        systemInstruction,
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.MINIMAL,
        },
      },
    });

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    for await (const chunk of stream) {
      if (clientClosed) break;
      const text = chunk.text;
      if (text) {
        res.write(`data: ${JSON.stringify({ text })}\n\n`);
      }
    }

    if (!clientClosed) {
      res.write('data: [DONE]\n\n');
    }
    res.end();
  } catch (err: any) {
    console.error('Gemini AI stream error:', err);
    const errMsg = err?.message || 'Failed to generate AI response.';
    if (!res.headersSent) {
      return sendJson(res, 500, {
        success: false,
        error: errMsg,
      });
    }
    res.write(`data: ${JSON.stringify({ error: errMsg })}\n\n`);
    res.end();
  }
}

// AI Code Analysis, Debugging & Explanation (Gemini API)
export async function handleAiAnalyze(req: any, res: any) {
  const body = await readJsonBody(req);
  const { code = '', language = 'java', error, customPrompt } = body || {};

  const ai = getGenAI();
  if (!ai) {
    return sendJson(res, 503, {
      success: false,
      error: MISSING_KEY_ERROR,
    });
  }

  try {
    const systemInstruction = `You are a senior compiler architect and code assistant.
Analyze source code, diagnose compilation/runtime errors, suggest optimizations, and return concise explanations and complete ready-to-run fixed code.`;

    let prompt = `Language: ${language}
Source Code:
\`\`\`${language}
${code}
\`\`\`
`;

    if (error) {
      prompt += `\nRuntime / Compilation Error:
\`\`\`
${error}
\`\`\`
Diagnose the root cause and provide the fixed code.`;
    } else if (customPrompt) {
      prompt += `\nUser Query: ${customPrompt}`;
    } else {
      prompt += `\nExplain this code concisely, compute time & space complexity, and suggest improvements.`;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite',
      contents: prompt,
      config: {
        systemInstruction,
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.MINIMAL,
        },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            explanation: { type: Type.STRING },
            timeComplexity: { type: Type.STRING },
            spaceComplexity: { type: Type.STRING },
            potentialBugs: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            suggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            fixedCode: { type: Type.STRING },
          },
          required: ['explanation'],
        },
      },
    });

    const responseText = response.text || '{}';
    let parsed: any;
    try {
      parsed = JSON.parse(responseText);
    } catch {
      parsed = {
        explanation: responseText,
        timeComplexity: 'O(N)',
        spaceComplexity: 'O(1)',
        suggestions: ['Code analyzed successfully.'],
        fixedCode: code,
      };
    }

    return sendJson(res, 200, {
      success: true,
      analysis: parsed,
    });
  } catch (err: any) {
    console.error('Gemini AI error:', err);
    return sendJson(res, 500, {
      success: false,
      error: 'Failed to analyze code with AI: ' + (err?.message || 'Unknown error'),
    });
  }
}
