import { sql } from 'drizzle-orm'
import { z } from 'zod'
import { getDb } from '../../db'
import { totals } from '../../db/schema'
import { sources, devices, placements, isLocal } from '../interests'
import { env } from 'cloudflare:workers'

export const breakdown = z.object({
  source: z.enum(sources).default('direct'),
  device: z.enum(devices).default('unknown'),
  placement: z.enum(placements).default('hero'),
})

export function preview(request: Request) {
  const hostname = new URL(request.url).hostname
  return env.DAYFERN_MODE === 'preview' || isLocal(hostname)
}

export function reply(status: number, fields: Record<string, unknown> = {}) {
  return Response.json(
    { ok: status === 200, ...fields },
    { status, headers: { 'Cache-Control': 'no-store' } },
  )
}

export async function read(request: Request, handler: (data: unknown) => Promise<Response>) {
  const origin = request.headers.get('origin')
  if (
    request.headers.get('sec-fetch-site') === 'cross-site' ||
    (origin && origin !== new URL(request.url).origin)
  )
    return reply(403)
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') return reply(415)
  if (!request.body || Number(request.headers.get('content-length')) > 2048) return reply(413)
  const reader = request.body.getReader()
  let data: unknown
  try {
    let size = 0,
      body = ''
    const decoder = new TextDecoder()
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > 2048) {
        await reader.cancel()
        return reply(413)
      }
      body += decoder.decode(value, { stream: true })
    }
    data = JSON.parse(body + decoder.decode())
  } catch {
    return reply(400)
  }
  try {
    return await handler(data)
  } catch {
    return reply(503)
  }
}

export async function count(request: Request, event: string, tags?: z.infer<typeof breakdown>) {
  const { day, source, device, placement, scope, event: kind } = totals
  await getDb()
    .insert(totals)
    .values({
      day: new Date().toISOString().slice(0, 10),
      scope: preview(request) ? 'preview' : 'live',
      event,
      source: tags?.source ?? '-',
      device: tags?.device ?? '-',
      placement: tags?.placement ?? '-',
      total: 1,
    })
    .onConflictDoUpdate({
      target: [day, scope, kind, source, device, placement],
      set: { total: sql`${totals.total} + 1` },
    })
}
