import { sqliteTable, text, integer, primaryKey } from 'drizzle-orm/sqlite-core'
export const earlyAccess = sqliteTable('early_access', {
  email: text('email').primaryKey().notNull(),
  mac: integer('mac', { mode: 'boolean' }).notNull(),
  windows: integer('windows', { mode: 'boolean' }).notNull(),
  joinedAt: integer('joined_at').notNull(),
  firstName: text('first_name'),
  interest: text('interest'),
  consent: text('consent').notNull(),
  removalHash: text('removal_hash'),
})

// Aggregate counters only. No contact or visitor IDs.
export const totals = sqliteTable(
  'waitlist_counts',
  {
    day: text('day').notNull(),
    scope: text('scope').notNull(),
    event: text('event').notNull(),
    source: text('source').notNull(),
    device: text('device').notNull(),
    placement: text('placement').notNull(),
    total: integer('total').notNull(),
  },
  (t) => [primaryKey({ columns: [t.day, t.scope, t.event, t.source, t.device, t.placement] })],
)
