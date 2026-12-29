import type { Tool } from '../tools'
type Use = {
  slug: string
  short: string
  title: string
  blurb: string
  example: string
  topic: Tool
  guide: string
  ideas: [Tool, string, string][]
}
export const uses: Use[] = [
  {
    slug: 'work',
    short: 'Work',
    title: 'Keep projects moving between meetings.',
    blurb:
      'Turn meeting notes into tasks, link the working files, and find time for the work that needs your full attention.',
    example: 'Fit a writing task into a busy calendar.',
    topic: 'today',
    guide: 'plan-a-busy-day',
    ideas: [
      [
        'memory',
        'Turn a decision into a task',
        'Save a client’s change request in Memory. Turn it into a task and keep a link to the original note so you can check the wording.',
      ],
      [
        'tasks',
        'Keep the file with the work',
        'Add the brief, a link to the draft, and a deadline. If a review has to happen first, set it as a prerequisite.',
      ],
      [
        'focus',
        'Resume after a call',
        'Use Quick capture to leave a next step and pause the timer. Resume with the draft and the time you had left.',
      ],
    ],
  },
  {
    slug: 'study',
    short: 'Study',
    title: 'Turn a deadline into study sessions.',
    blurb:
      'Break assignments into smaller tasks, keep sources close, and focus on one part of the work at a time.',
    example: 'Try a short focus session.',
    topic: 'focus',
    guide: 'sort-a-brain-dump',
    ideas: [
      [
        'tasks',
        'Break down an assignment',
        'Give the paper a deadline. Separate finding sources, building an outline, and drafting each section into steps you can check off.',
      ],
      [
        'memory',
        'Keep your sources easy to find',
        'Save a quote while reading and link the article to your notes. Search a phrase later to find the original.',
      ],
      [
        'habits',
        'Make practice part of your week',
        'Set a weekly target for language practice. Record a session when it fits between classes and see which days you’ve studied.',
      ],
    ],
  },
  {
    slug: 'personal',
    short: 'Personal life',
    title: 'Make time for the things you mean to do.',
    blurb:
      'Keep errands, routines, and personal projects together. See which ones fit around the commitments you already have.',
    example: 'Try a flexible reading goal.',
    topic: 'habits',
    guide: 'shorter-morning',
    ideas: [
      [
        'habits',
        'Choose a weekly goal',
        'Set a target of three walks each week. Count each day you get outside, even if you change your plans.',
      ],
      [
        'tasks',
        'Separate errands from routines',
        'Use a recurring task for the monthly rent payment. For a trip, group bookings in a project and keep the confirmation links attached.',
      ],
      [
        'today',
        'Reset after time away',
        'Fresh Start brings deadlines back into view and collects the rest under Review later. Decide what deserves time today.',
      ],
    ],
  },
]
