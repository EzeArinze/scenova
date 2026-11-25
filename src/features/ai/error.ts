export type DraftErrorCode =
  | 'busy' // the provider is rate limiting us
  | 'error' // provider down or another passing failure
  | 'bad_output' // the model answered, but not in a usable shape
  | 'no_photo' // nothing to draft from
  | 'config' // missing key, wrong model name: retrying cannot help

export class DraftError extends Error {
  constructor(
    public code: DraftErrorCode,
    message: string,
  ) {
    super(message)
    this.name = 'DraftError'
  }
  /** False when trying again cannot change the result. */
  get retryable() {
    return this.code !== 'no_photo' && this.code !== 'config'
  }
}

export class DraftLimitError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'DraftLimitError'
  }
}

export function toDraftError(e: unknown): DraftError {
  if (e instanceof DraftError) return e
  const status =
    typeof e === 'object' && e !== null && 'status' in e
      ? Number((e as { status: unknown }).status)
      : NaN
  const message = e instanceof Error ? e.message : String(e)
  // 429 is our quota, 503 is Google's own overload. Both pass with time.
  if (status === 429 || status === 503) return new DraftError('busy', message)
  // Bad key, no access, unknown model: the same request will keep failing.
  if (status === 400 || status === 401 || status === 403 || status === 404) {
    return new DraftError('config', message)
  }
  return new DraftError('error', message)
}
