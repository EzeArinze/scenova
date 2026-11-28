import z from 'zod'

export const projectParam = z.object({
  cursor: z.string().default(''),
})
