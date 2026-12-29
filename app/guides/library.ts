import type { Tool } from '../tools'

type Guide = {
  slug: string
  name: string
  topic: string
  art: string
  intro: string
  tool: Tool
  steps: [string, string][]
  templateTitle: string
  template: string[]
}
export const guides: Guide[] = [
  {
    slug: 'return-after-a-call',
    name: 'Pick up where the call cut in',
    topic: 'Interruptions',
    art: 'receiver',
    tool: 'focus',
    intro:
      'You were halfway through a draft when the phone rang. Leave a short note for the person who has to open that draft again. That person is you.',
    steps: [
      [
        'Mark the exact spot',
        'Name the file and the last line you edited. “Budget proposal, travel section” gives you a place to start when you reopen your draft.',
      ],
      [
        'Leave one instruction',
        'Write the action you were about to take, including the detail you might forget. For example, “Add the train fare to the travel budget.” Pause your timer if one is running.',
      ],
      [
        'Give the call its own note',
        'If the conversation produces a new task, capture it separately. In Dayfern, Quick capture sends the note to Memory while the original session stays open.',
      ],
      [
        'Return through the smallest action',
        'Open the travel section. Add the fare, then decide whether to resume the timer or leave a new instruction for later. If you had to step away without warning, start with the last thing you remember changing.',
      ],
    ],
    templateTitle: 'A note to come back to',
    template: [
      'I left off at…',
      'The next action is…',
      'I’ll need this file or link…',
      'The new request can wait until…',
    ],
  },
  {
    slug: 'plan-a-busy-day',
    name: 'Plan a day that’s already full',
    topic: 'Daily planning',
    art: 'calendar',
    tool: 'today',
    intro:
      'It’s 9:20. You have a call at ten and a report due at lunch. Start with the time you can actually use.',
    steps: [
      [
        'Draw the fixed edges',
        'Put the call on your timeline first. Include the time you need to get ready. If preparation starts at 9:50, the real opening is 30 minutes.',
      ],
      [
        'Choose a visible result',
        'Name what you could point to when the gap ends. “Write the first three findings” is easier to check than “Work on the report.” If it still feels too large, choose a single finding.',
      ],
      [
        'Leave room to switch',
        'Give the draft 25 minutes and keep the last five to save your file and write down what comes next. In Today, check the suggested slot against your fixed commitments before applying the plan.',
      ],
      [
        'Decide what can move',
        'If the call starts early, protect the part with a deadline. Move a flexible item, or shrink the result. Check the revised plan before accepting any changes.',
      ],
    ],
    templateTitle: 'A plan for one opening',
    template: [
      'The next fixed event starts at…',
      'I need to switch at…',
      'My available time is…',
      'The result I want is…',
      'If time gets tight, I can move…',
    ],
  },
  {
    slug: 'shorter-morning',
    name: 'Keep a shorter morning routine',
    topic: 'Routines',
    art: 'coffee',
    tool: 'routines',
    intro:
      'Some mornings have ten minutes. Others have three. Give your familiar routine a short version you can choose on the day.',
    steps: [
      [
        'Pick a familiar cue',
        'Choose something you already do, like putting a mug on the desk. Use it as the moment to begin. Keep the first action easy to name.',
      ],
      [
        'Write the ordinary version',
        'For example, spend two minutes getting a drink, five minutes stretching and three deciding what to work on first. Write down the usual length beside each step.',
      ],
      [
        'Make a three-minute version',
        'Try one minute per step. Fill the glass, move for a moment, then name one priority. Keep the usual plan for mornings when you have more time.',
      ],
      [
        'Give the last step somewhere to go',
        'Make the last action specific enough to hand off to a task. “Open the draft and write the first sentence” is something you can start as soon as you finish your drink.',
      ],
    ],
    templateTitle: 'Two versions of one routine',
    template: [
      'My starting cue…',
      'Usual steps and minutes…',
      'One-minute version of each step…',
      'The task I’ll open afterwards…',
    ],
  },
  {
    slug: 'sort-a-brain-dump',
    name: 'Give a brain dump three places to go',
    topic: 'Capture',
    art: 'pencils',
    tool: 'capture',
    intro:
      'A meeting time, a passing idea and something you promised to do can land in the same note. Here’s how to sort them without losing the original.',
    steps: [
      [
        'Start with one line per thought',
        'Try “Meet Maya at two tomorrow”, “Ask Ben for the lake photo” and “The blue cover looked best.” Write down the words you have. Sorting can come afterwards.',
      ],
      [
        'Put commitments on the calendar',
        'Find the lines tied to a particular time. Check the day and length of Maya’s meeting. If a detail is missing, leave yourself a question instead of guessing.',
      ],
      [
        'Give actions a verb',
        '“Lake photo” could mean several things. “Ask Ben for the lake photo” has a clear finish. Turn that line into a task and link it to your photo book project.',
      ],
      [
        'Keep the rest as notes',
        'The cover colour is a decision to remember. Store it in Memory and link it to the book. Search for “cover” when it is time to order. Check the original once before closing the list.',
      ],
    ],
    templateTitle: 'A three-part sort',
    template: [
      'Commitments with a date and time…',
      'Actions I can check off…',
      'Details to keep for later…',
      'The first action I’ll take…',
    ],
  },
]
