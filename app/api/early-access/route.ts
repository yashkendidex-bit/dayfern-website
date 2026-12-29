import { z } from 'zod'
import { eq } from 'drizzle-orm'
import { getDb } from '../../../db'
import { earlyAccess } from '../../../db/schema'
import { breakdown, count, preview, read, reply } from '../intake'

const signup = z
  .object({
    email: z.string().trim().max(254).email().toLowerCase(),
    company: z.literal('').optional(),
    tags: breakdown.optional(),
  })
  .strict()

async function removalHash(token: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token))
  return Array.from(new Uint8Array(bytes), (n) => n.toString(16).padStart(2, '0')).join('')
}

export async function POST(request: Request) {
  return read(request, async (data) => {
    const input = signup.safeParse(data)
    if (!input.success) return reply(400)
    const { email, tags } = input.data
    const local = preview(request)
    const token = crypto.randomUUID()
    const added = await getDb()
      .insert(earlyAccess)
      .values({
        email,
        joinedAt: Date.now(),
        removalHash: await removalHash(token),
        // Neither platform was requested. Preserve any existing signup unchanged.
        mac: false,
        windows: false,
        consent: local ? 'Demo only. No invitations.' : 'Dayfern waitlist · invitation only · v1',
      })
      .onConflictDoNothing()
      .returning({ at: earlyAccess.joinedAt })
    if (added.length) await count(request, 'signup', tags).catch(() => {})
    // Same response shape on a retry. A repeat request cannot replace the original key.
    return reply(200, { preview: local, token })
  })
}

export async function DELETE(request: Request) {
  return read(request, async (data) => {
    const input = z.object({ token: z.string().uuid() }).strict().safeParse(data)
    if (!input.success) return reply(400)
    const removed = await getDb()
      .delete(earlyAccess)
      .where(eq(earlyAccess.removalHash, await removalHash(input.data.token)))
      .returning({ at: earlyAccess.joinedAt })
    if (!removed.length) return reply(404)
    await count(request, 'removed').catch(() => {})
    return reply(200)
  })
}
