import { GoogleGenAI, ThinkingLevel, type Part } from '@google/genai'
import {
  buildUserText,
  RESPONSE_JSON_SCHEMA,
  SYSTEM_INSTRUCTION,
  type DraftInput,
} from './prompt'
import {
  buildRewriteText,
  REWRITE_RESPONSE_JSON_SCHEMA,
  REWRITE_SYSTEM_INSTRUCTION,
  type RewriteInput,
} from './rewrite-prompt'
import { DraftError, toDraftError } from './error'
import { env } from '#/lib/env/server'

export type DraftProvider = {
  draft(input: DraftInput): Promise<unknown>
  rewriteScene(input: RewriteInput): Promise<unknown>
}

const DEFAULT_MODEL = 'gemini-3.5-flash-lite'
const GEMINI_REWRITE_MODEL = 'gemini-3.5-flash-lite'

async function generateJson(request: {
  model: string
  parts: Part[]
  systemInstruction: string
  schema: unknown
  timeout?: number
  ai: GoogleGenAI
}) {
  let text: string | undefined
  try {
    const res = await request.ai.models.generateContent({
      model: request.model,
      contents: [{ role: 'user', parts: request.parts }],
      config: {
        systemInstruction: request.systemInstruction,
        responseMimeType: 'application/json',
        responseJsonSchema: request.schema,
        temperature: 0.7,
        // Thinking tokens count against this limit, so leave room.
        maxOutputTokens: 8192,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        ...(request.timeout
          ? { httpOptions: { timeout: request.timeout } }
          : {}),
      },
    })
    text = res.text
  } catch (e) {
    throw toDraftError(e)
  }

  if (!text) throw new DraftError('bad_output', 'Empty model answer')
  try {
    return JSON.parse(text) as unknown
  } catch {
    throw new DraftError('bad_output', 'The model answer was not JSON')
  }
}

export function geminiProvider(): DraftProvider {
  const apiKey = env.GEMINI_API_KEY
  if (!apiKey) throw new DraftError('config', 'GEMINI_API_KEY is not set')
  const model = env.GEMINI_MODEL || DEFAULT_MODEL
  const ai = new GoogleGenAI({ apiKey })

  return {
    draft(input) {
      return generateJson({
        ai,
        model,
        parts: [
          ...input.images.map((img) => ({
            inlineData: {
              mimeType: img.mime,
              data: Buffer.from(img.bytes).toString('base64'),
            },
          })),
          { text: buildUserText(input) },
        ],
        systemInstruction: SYSTEM_INSTRUCTION,
        schema: RESPONSE_JSON_SCHEMA,
      })
    },
    rewriteScene(input) {
      return generateJson({
        ai,
        model: GEMINI_REWRITE_MODEL || model,
        parts: [{ text: buildRewriteText(input) }],
        systemInstruction: REWRITE_SYSTEM_INSTRUCTION,
        schema: REWRITE_RESPONSE_JSON_SCHEMA,
        timeout: 60_000,
      })
    },
  }
}

export function getProvider(): DraftProvider {
  return geminiProvider()
}
