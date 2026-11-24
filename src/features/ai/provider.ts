// The one place that knows which model drafts the ad. Swap the provider here
// (or add one) without touching the job or the database code.

import { GoogleGenAI, ThinkingLevel } from '@google/genai'
import {
  buildUserText,
  RESPONSE_JSON_SCHEMA,
  SYSTEM_INSTRUCTION,
  type DraftInput,
} from './prompt'
import { DraftError } from './normalize'

export type DraftProvider = {
  /** Returns the model's JSON answer, not yet checked. */
  draft(input: DraftInput): Promise<unknown>
}

// ---------------------------------------------------------------- Gemini

const DEFAULT_MODEL = 'gemini-3.8-flash'

function toDraftError(e: unknown): DraftError {
  if (e instanceof DraftError) return e
  const status =
    typeof e === 'object' && e !== null && 'status' in e
      ? Number((e as { status: unknown }).status)
      : NaN
  const message = e instanceof Error ? e.message : String(e)
  if (status === 429) return new DraftError('busy', message)
  // Bad key, no access, unknown model: the same request will keep failing.
  if (status === 400 || status === 401 || status === 403 || status === 404) {
    return new DraftError('config', message)
  }
  return new DraftError('error', message)
}

export function geminiProvider(
  env: Record<string, string | undefined> = process.env,
): DraftProvider {
  const apiKey = env.GEMINI_API_KEY
  if (!apiKey) throw new DraftError('config', 'GEMINI_API_KEY is not set')
  const model = env.GEMINI_MODEL || DEFAULT_MODEL
  // GEMINI_BASE_URL exists only so tests can point the client at a local server.
  const ai = new GoogleGenAI({
    apiKey,
    ...(env.GEMINI_BASE_URL
      ? { httpOptions: { baseUrl: env.GEMINI_BASE_URL } }
      : {}),
  })

  return {
    async draft(input) {
      let text: string | undefined
      try {
        const res = await ai.models.generateContent({
          model,
          contents: [
            {
              role: 'user',
              parts: [
                ...input.images.map((img) => ({
                  inlineData: {
                    mimeType: img.mime,
                    data: Buffer.from(img.bytes).toString('base64'),
                  },
                })),
                { text: buildUserText(input) },
              ],
            },
          ],
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            responseMimeType: 'application/json',
            responseJsonSchema: RESPONSE_JSON_SCHEMA,
            temperature: 0.7,
            // Thinking tokens count against this limit, so leave room.
            maxOutputTokens: 8192,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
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
    },
  }
}

// ------------------------------------------------------------------ Mock

/**
 * No network, no key. For local development and tests. Put one of these words
 * in the brief to get a failure: __unusable, __bad, __busy, __down.
 */
export function mockProvider(): DraftProvider {
  return {
    async draft(input) {
      const b = input.brief
      if (b.includes('__busy')) throw new DraftError('busy', 'mock busy')
      if (b.includes('__down')) throw new DraftError('error', 'mock down')
      if (b.includes('__bad')) return { usable: true, label: '', scenes: [] }
      if (b.includes('__unusable')) {
        return {
          usable: false,
          problem: 'This is a screenshot, not a product photo.',
          scenes: [],
        }
      }
      return {
        usable: true,
        problem: '',
        label: 'a tube of body lotion',
        brandName: 'Mockbrand',
        category: 'skincare',
        omittedClaims: [],
        scenes: [
          {
            title: 'Meet the lotion',
            visual: 'The presenter holds the tube up to the camera.',
            spokenLine: "Okay, I've got to show you this lotion.",
            caption: 'My daily lotion',
            seconds: 4,
          },
          {
            title: 'First squeeze',
            visual: 'The presenter squeezes a little onto their hand.',
            spokenLine: 'You only need a tiny bit, and it feels so light.',
            caption: 'A little goes far',
            seconds: 6,
          },
          {
            title: 'Rub it in',
            visual: 'The presenter rubs it into their arm.',
            spokenLine: "It sinks in fast and I'm not left feeling sticky.",
            caption: 'Sinks in fast',
            seconds: 6,
          },
          {
            title: 'Try it',
            visual: 'The presenter smiles and sets the tube down.',
            spokenLine: 'Give it a go, I think you will like it.',
            caption: 'Give it a go',
            seconds: 4,
          },
        ],
      }
    },
  }
}

export function getProvider(
  env: Record<string, string | undefined> = process.env,
): DraftProvider {
  return env.DRAFT_PROVIDER === 'mock' ? mockProvider() : geminiProvider(env)
}
