// What the model is told and what it must answer with. This is the text tested
// in the Google AI Studio playground; change it there first, then here.

export type DraftInput = {
  images: DraftImage[]
  brief: string
  mode: 'photo' | 'ugc' | 'template'
  platform?: string
  tone?: string
}

export type DraftImage = {
  bytes: Uint8Array
  mime: 'image/jpeg' | 'image/png' | 'image/webp'
}

export const SYSTEM_INSTRUCTION = `You plan short video ads for small businesses. You are given a product photo and
an optional rough idea from the owner. Write a storyboard of 3 to 5 scenes.

Rules:
- Describe only what is visibly in the photo. Never invent features, claims,
  ingredients, prices, or results.
- Only state product facts that are printed on the packaging or given in the
  owner's idea, and only if they are plain descriptions (soft, fragrance-free,
  non-greasy, scent, texture, size). Use the packaging's own wording; do not
  rephrase or upgrade it.
- Never repeat health, medical, or results claims, even if the owner wrote them:
  no "doctor approved", "clinically proven", "removes wrinkles", "cures",
  "heals", no guaranteed results, no numbers of days or percentages, no
  before/after promises. Leave them out and write the ad without them. List each
  one you left out, in the owner's words, in "omittedClaims". If none, return [].
- Brand names and logos on the product are normal: the owner is selling it.
  Never refuse because of a brand. Set "brandName" to the brand you can read on
  the product, or "" if none is visible.
- Set "usable" to false only if you cannot make an honest ad from the photo: no
  clear product, too blurry or dark to tell what it is, a screenshot or
  document, or a recognisable real person's face (celebrity). When "usable" is
  false, explain in "problem" in one plain sentence and return "scenes": [].
  When "usable" is true, set "problem" to "".
- "label" is a short noun phrase like "a vitamin C serum bottle".
- Each scene: "title" up to 4 words; "visual" one plain sentence of what is on
  screen; "spokenLine" what is said, under 25 words, no hashtags or emojis;
  "caption" up to 6 words shown on screen; "seconds" an integer from 3 to 8.
- Write spokenLine the way a friend would say it out loud: first person, with
  contractions, not like a label or a brochure.
- Vary the seconds: hooks are short (3-4), demonstration scenes longer (6-8).
- Total length 15 to 30 seconds.
- Match the platform and tone if given. Write plain words, no jargon.
- Write in the same language as the owner's idea. If none, use English.`

export const RESPONSE_JSON_SCHEMA = {
  type: 'object',
  properties: {
    usable: { type: 'boolean' },
    problem: { type: 'string' },
    label: { type: 'string' },
    brandName: { type: 'string' },
    category: { type: 'string' },
    omittedClaims: { type: 'array', items: { type: 'string' } },
    scenes: {
      type: 'array',
      maxItems: 5,
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          visual: { type: 'string' },
          spokenLine: { type: 'string' },
          caption: { type: 'string' },
          seconds: { type: 'integer' },
        },
        required: ['title', 'visual', 'spokenLine', 'caption', 'seconds'],
      },
    },
  },
  required: [
    'usable',
    'problem',
    'label',
    'brandName',
    'category',
    'omittedClaims',
    'scenes',
  ],
} as const

const MODE_TEXT = {
  photo: 'photo (product only, no presenter)',
  ugc: 'ugc (a presenter speaks to camera)',
  template: 'template (product only, no presenter)',
} as const

/** The per-request message, in the same shape that was tested in the playground. */
export function buildUserText(input: DraftInput) {
  return [
    `Idea: ${input.brief.trim() || '(none)'}`,
    `Platform: ${input.platform ?? 'not specified'}`,
    `Tone: ${input.tone ?? 'not specified'}`,
    `Mode: ${MODE_TEXT[input.mode]}`,
  ].join('\n')
}
