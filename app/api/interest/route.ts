import { z } from 'zod'
import { events, obstacles } from '../../interests'
import { breakdown, read, count, reply } from '../intake'

const signal = z.union([
  z.object({ event: z.enum(events), tags: breakdown }).strict(),
  z.object({ event: z.literal('answer'), answer: z.enum(obstacles) }).strict(),
])
export async function POST(request: Request) {
  return read(request, async (data) => {
    const input = signal.safeParse(data)
    if (!input.success) return reply(400)
    const s = input.data
    if (s.event === 'answer') await count(request, 'answer/' + s.answer)
    else await count(request, s.event, s.tags)
    return reply(200)
  })
}
