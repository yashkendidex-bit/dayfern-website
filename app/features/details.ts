import type { Tool } from '../tools'

type Detail = {
  title: string
  intro: string
  hint: string
  heading: string
  stops: [string, string][]
  guide: string
  next: Tool
}

export const details: Record<Tool, Detail> = {
  routines: {
    title: 'Keep a routine, even on busy days.',
    intro:
      'Create a sequence of timed steps for studying, getting started, or winding down. Choose a shorter version when you have less time.',
    hint: 'Compare three versions of a morning routine. The full version stays intact.',
    heading: 'One routine, three lengths.',
    stops: [
      [
        'Save the full version',
        'Start from a template or add your own steps. Give each one a time and decide which steps you always want to include.',
      ],
      [
        'Pick what fits',
        'Compare Normal, Light, and Minimal. Check what changed before you start. Shortening one session leaves your saved routine intact.',
      ],
      [
        'Count a completed day',
        'Link a routine to a weekly habit. Finishing an agreed shorter version counts for the day, and multiple runs on the same day count once.',
      ],
    ],
    guide: 'shorter-morning',
    next: 'memory',
  },
  capture: {
    title: 'Catch a thought from any window.',
    intro:
      'Open Quick capture while Dayfern is running. Save a note, add a task, or sort a mixed list into actions and appointments.',
    hint: 'Sort the sample, then change the category of a line. Everything stays in this tab.',
    heading: 'A shortcut for loose ideas.',
    stops: [
      [
        'Capture from another app',
        'Use Command + Shift + J on Mac or Ctrl + Shift + J on Windows. You can change the shortcut in Settings if another app uses it.',
      ],
      [
        'Review a mixed list',
        'Use Brain dump for several thoughts at once. Check the proposed tasks, notes, and commitments. You can change a category, day, or duration before saving.',
      ],
      [
        'Stay with the original task',
        'With a task in Focus, park a thought in Memory or save the next action and pause. The second option leaves a starting point for when you resume.',
      ],
    ],
    guide: 'sort-a-brain-dump',
    next: 'assistant',
  },
  habits: {
    title: 'Make room for a weekly routine.',
    intro:
      'Choose how often you want to read, move, or practice. Count each day you show up, even when your week changes.',
    hint: 'Select a day to try tracking a habit. Choose it again to undo.',
    heading: 'A goal that fits your week.',
    stops: [
      [
        'Choose a clear action',
        'Start with a habit you can recognize as finished, like reading twenty pages or practicing guitar for ten minutes.',
      ],
      [
        'Set a weekly target',
        'Choose how many days to aim for. Four times a week still leaves room to switch Tuesday for Friday.',
      ],
      [
        'Keep deadlines separate',
        'Use a recurring task for something due on a set date, like paying rent. Each occurrence gets its own place on the list.',
      ],
    ],
    guide: 'shorter-morning',
    next: 'routines',
  },
  today: {
    title: 'Fit tasks around your commitments.',
    intro:
      'See your next task beside the commitments you already have. Dayfern looks for a gap and leaves the final call to you.',
    hint: 'Change the task length to see where it fits.',
    heading: 'A plan you can change.',
    stops: [
      [
        'Start with one thing',
        'Bring up the current task and the first step you haven’t finished. Attach a file or a link so you can open your work directly.',
      ],
      [
        'Check the timing',
        'Compare your work with fixed events on the timeline. A stand-up stays put when you make room for another task.',
      ],
      [
        'Keep the rest in sight',
        'When a meeting runs over, review which tasks still fit. At the end of the day, leave a first action for tomorrow.',
      ],
    ],
    guide: 'plan-a-busy-day',
    next: 'tasks',
  },
  tasks: {
    title: 'Organize projects, tasks, and files.',
    intro:
      'Keep deadlines, notes, and files with the task they belong to. Break the work into steps you can check off one at a time.',
    hint: 'Check off a step in this example to update the plan.',
    heading: 'From the list to the first step.',
    stops: [
      [
        'Collect loose tasks',
        'Add an item as soon as it comes to mind. Keep the title short and add details when you’re ready.',
      ],
      [
        'Give work a home',
        'Group related work in a project. Link a file, folder, app, or web address to a task so you can open it when you start work.',
      ],
      [
        'Put things in order',
        'Open a task to add steps, an estimate or a prerequisite. Dayfern can wait for an earlier task to finish before suggesting the next.',
      ],
    ],
    guide: 'sort-a-brain-dump',
    next: 'focus',
  },
  focus: {
    title: 'Stay focused on one task.',
    intro:
      'Start with a single step. When you need to leave, pause and return to the same task with your time still on the clock.',
    hint: 'Try a two-minute session. Pause and resume it here.',
    heading: 'One step stays in view.',
    stops: [
      [
        'See the next action',
        'Choose an untimed session or start a countdown. Compact mode keeps the step close while you work in another window.',
      ],
      [
        'Pause without finishing',
        'A pause holds the remaining time. Resume to continue, or finish the session and leave the task open.',
      ],
      [
        'Save a thought',
        'With a task in Focus, Quick capture can park a thought or save a next step and pause. The saved instruction takes priority when you resume.',
      ],
    ],
    guide: 'return-after-a-call',
    next: 'habits',
  },
  memory: {
    title: 'Find any note by a few words.',
    intro:
      'Keep notes, files and ideas connected to the work they came from. Search a phrase or a linked task when the details slip away.',
    hint: 'Search the example notes for “lake” or “cover”.',
    heading: 'Keep your sources close.',
    stops: [
      [
        'Find a note',
        'Search the words you remember, a linked task name or the project. Pin notes you use often.',
      ],
      [
        'Keep the context',
        'Open a note to read the details, add a file or change the wording. The source can stay with the work.',
      ],
      [
        'Turn an idea into a task',
        'Create a task from a note and review it before saving. The link in Memory leads back to that work.',
      ],
    ],
    guide: 'sort-a-brain-dump',
    next: 'capture',
  },
  assistant: {
    title: 'Ask for a change. Check the details.',
    intro:
      'Bring a thought, a list or a calendar change. Review what Dayfern understood, change the details and decide what to keep.',
    hint: 'Choose a sample to preview. This demo uses prepared examples and sends nothing to AI.',
    heading: 'You decide what changes.',
    stops: [
      [
        'Choose an output',
        'Start with a task, a schedule change or a summary. Read the proposal and check the details before anything changes.',
      ],
      [
        'Check what you share',
        'Simple previews can use local rules. Cloud AI is optional and starts off. Review what you send before requesting a cloud draft.',
      ],
      [
        'Review the result',
        'Look over proposed actions and correct the names or times. You can dismiss the proposal and keep working.',
      ],
    ],
    guide: 'plan-a-busy-day',
    next: 'today',
  },
}
