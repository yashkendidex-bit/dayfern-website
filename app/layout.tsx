import type { Metadata } from 'next'
import { headers } from 'next/headers'
import './samples.css'
import './dayfern.css'
import './library.css'
import './demos.css'
import './home.css'
import './pages.css'

const description =
  'Dayfern is a productivity app for tasks, projects, habits, notes, and focus sessions. Join the free waitlist for a launch invitation.'
export async function generateMetadata(): Promise<Metadata> {
  const request = await headers()
  const host = request.get('host') ?? 'localhost'
  const protocol = /^(localhost|127\.0\.0\.1)(:|$)/.test(host) ? 'http' : 'https'
  const title = 'Dayfern — One app to get things done'
  return {
    title,
    description,
    metadataBase: new URL(protocol + '://' + host),
    icons: { icon: '/favicon.svg' },
    openGraph: {
      type: 'website',
      title,
      description,
      images: [
        {
          url: '/images/share.jpg',
          width: 1200,
          height: 630,
          alt: 'Dayfern — One app to get things done.',
        },
      ],
    },
    twitter: { card: 'summary_large_image', title, description, images: ['/images/share.jpg'] },
  }
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body id="top" className="dayfern-waitlist">
        {children}
      </body>
    </html>
  )
}
