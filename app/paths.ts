import type { Tool } from './tools'

// Use full document navigation so deep links and hash targets work on the
// local Vinext build, including the return trip from pricing.
export const paths = {
  home: '/',
  overview: '/features',
  feature: (slug: Tool) => '/features/' + slug,
  cases:'/use-cases',
  useCase:(slug:string)=>'/use-cases/'+slug,
  guides: '/guides',
  guide: (slug: string) => '/guides/' + slug,
  method: '/method',
  help: '/help',
  pricing: '/pricing',
  privacy: '/privacy',
  how: '/#features',
  faq: '/#faq',
} as const
