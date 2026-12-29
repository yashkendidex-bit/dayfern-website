export const obstacles = [
  'Choosing what to do',
  'Getting started',
  'Staying focused',
  'Coming back after a break',
  'Keeping a routine',
] as const

export const devices = ['phone', 'desktop', 'unknown'] as const
export const sources = ['direct', 'social', 'search', 'referral', 'email', 'other'] as const
export const placements = [
  'hero',
  'example',
  'closing',
  'guide',
  'inside',
  'header',
  'planner',
  'evening',
  'story',
] as const
export const events = [
  'visit',
  'demo_return',
  'planner_try',
  'tool_try',
  'copy_link',
  'form_start',
  'save_error',
] as const
export const isLocal = (hostname: string) =>
  ['localhost', '127.0.0.1', '[::1]'].includes(hostname) || hostname.endsWith('.local')
export const worksheet = '/guides/return-after-a-call#worksheet'
