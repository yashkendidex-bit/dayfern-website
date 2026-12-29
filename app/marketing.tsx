import Image from 'next/image'
import { ArrowRight, Plus, HardDrive, WifiOff, ListChecks, ChevronDown } from 'lucide-react'
import { Header, Footer, Closing } from './navigation'
import { InviteButton, Waitlist } from './access'
import { Preview } from './preview'
import { Showcase } from './showcase'
import { CaseLinks } from './use-cases/directory'
import { paths } from './paths'

const faq = [
  {
    question: 'What exactly is Dayfern?',
    answer:
      'Dayfern is a productivity app for work, study, and everyday life. Organize projects, tasks, habits, and notes, then start a focus session with the files you need. You can pick your own task or get a suggestion based on your deadlines and available time.',
    link: paths.overview,
    label: 'Explore all features',
  },
  {
    question: 'What happens when I join the waitlist?',
    answer:
      'We’ll save your email and send one invitation when Dayfern is ready. Joining is free. You don’t need a card or an account. The question after signup is optional.',
  },
  {
    question: 'When can I try it, and on which devices?',
    answer:
      'We’re building Dayfern for Mac and Windows. We haven’t announced a release date or a mobile version. The examples on this website work in your browser.',
    link: '/use-cases',
    label: 'Try a use case',
  },
  {
    question: 'How is Dayfern different from a to-do list?',
    answer:
      'Dayfern helps with the work after you write down a task. It can suggest when the task fits, open the linked resources, and keep your next action and remaining focus time together if you stop.',
    link: paths.method,
    label: 'How suggestions work',
  },
  {
    question: 'Do I have to use AI?',
    answer:
      'No. You can organize tasks, take notes, track habits, and use focus sessions offline. Cloud AI is optional. You choose when to enable it and review a request before sending it.',
    link: '/features/assistant',
    label: 'Explore Assistant',
  },
  {
    question: 'Will the app be free?',
    answer:
      'We’re planning a paid app. You’ll see the price before deciding whether to subscribe. Joining the waitlist carries no commitment.',
    link: paths.pricing,
    label: 'View planned pricing',
  },
  {
    question: 'Can I leave the waitlist?',
    answer:
      'Yes. Open the privacy page in the same browser you used to join and choose Leave the waitlist. Keep your site data so the browser can find your removal key.',
    link: paths.privacy,
    label: 'Manage your signup',
  },
]

export default function Marketing() {
  return (
    <>
      <Header home />
      <main id="main" className="homepage">
        <section className="hero" aria-labelledby="hero-title">
          <div className="shell hero-body">
            <h1 id="hero-title">Get things done.</h1>
            <p>
              Dayfern connects tasks, notes, habits, and a focus timer in one app. It suggests what fits
              your time and saves your place when you pause.
            </p>
            <Waitlist place="hero" />
          </div>
          <div className="hero-art">
            <Image
              unoptimized
              src="/images/sky.webp"
              width="1774"
              height="887"
              alt=""
              loading="eager"
              fetchPriority="high"
              className="hero-view"
            />
            <Preview />
          </div>
          <a className="explore-jump" href="#features">
            Explore features <ChevronDown size={16} />
          </a>
        </section>
        <Showcase />
        <section className="suite-invite">
          <div className="shell">
            <div>
              <h2>Want to try Dayfern?</h2>
              <p>Join free for one email when we launch on Mac and Windows.</p>
            </div>
            <InviteButton place="example" />
          </div>
        </section>
        <section className="shell uses" id="uses">
          <h2>At work, in class, and at home.</h2>
          <CaseLinks />
        </section>
        <section className="private" aria-labelledby="private-title">
          <div className="shell">
            <div>
              <h2 id="private-title">Your work stays yours.</h2>
              <p>
                Your projects and notes live on your device. You decide when to share anything with cloud
                AI.
              </p>
              <a className="text-link" href="/help">
                More about Dayfern <ArrowRight size={17} />
              </a>
            </div>
            <div className="privacy-points">
              <div>
                <HardDrive />
                <h3>Local storage</h3>
                <p>Link files and folders directly to your tasks.</p>
              </div>
              <div>
                <WifiOff />
                <h3>Works offline</h3>
                <p>Update tasks, find notes, and start a timer without Wi-Fi.</p>
              </div>
              <div>
                <ListChecks />
                <h3>AI is optional</h3>
                <p>Review each request and approve any changes.</p>
              </div>
            </div>
          </div>
        </section>
        <section className="shell faq" id="faq" aria-labelledby="questions-title">
          <div>
            <h2 id="questions-title">Before you join</h2>
            <a className="text-link" href={paths.help}>
              Visit the help center <ArrowRight size={17} />
            </a>
          </div>
          <div>
            {faq.map(({ question, answer, link, label }) => (
              <details key={question}>
                <summary>
                  {question}
                  <Plus size={21} />
                </summary>
                <p>
                  {answer} {link && <a href={link}>{label}</a>}
                </p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <Closing home />
      <Footer />
    </>
  )
}
