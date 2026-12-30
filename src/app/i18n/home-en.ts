import type { homeAr } from './home-ar';

export const homeEn: typeof homeAr = {
  title: 'A monthly shift roster that is fair and clear to everyone',
  lead: 'Munawaba is a system for shift supervisors. It builds the month around working hours and rest rules, suggests a replacement when someone withdraws, and brings every change to the employee’s phone.',
  trySupervisor: 'Enter as supervisor',
  tryEmployee: 'Enter as employee',
  noSignUp: 'You get a ready team. No sign-up.',
  replay: 'Play again',
  replayNote: 'A replay of the actual algorithm steps for a demo team of 14.',

  tourTitle: 'The supervisor’s work on one screen',
  tourLead: 'The roster stays in the middle. Requests, rules and team details open beside it.',
  tour: [
    {
      name: 'Building',
      title: 'A full month in one step',
      text: 'Building starts with the hardest cells, then exchanges shifts until nights and weekends are close to even.',
      points: [
        'The gap between most and least is shown above the roster',
        'Every short cell is listed with the reason',
        'Manual edits stay in place when you rebuild',
      ],
      image: 'A full month after building, with the balance summary above it',
    },
    {
      name: 'Editing',
      title: 'Warnings appear before you choose',
      text: 'Open any cell to see what each shift would mean for the employee. You decide, with the reason in front of you.',
      points: [
        'Legal rules appear with their article number',
        'Team rules appear with the limit you set',
        'You can move and edit from the keyboard',
      ],
      image: 'Cell editor with a warning that names the broken rule',
    },
    {
      name: 'Requests',
      title: 'A withdrawal arrives with a replacement',
      text: 'The system suggests who can cover without breaking a rule and says why. Approval changes as little of the roster as possible.',
      points: [
        'Withdrawals, leave and swaps in one list',
        'The employee schedule opens beside the roster',
        'Approval updates both screens within seconds',
      ],
      image: 'A withdrawal with suggested replacements beside the roster',
    },
    {
      name: 'Rules',
      title: 'Your team’s rules as they are',
      text: 'Set shift times and staffing, then add what is particular to the team, such as no nights for one employee or a fixed day off.',
      points: [
        'Separate shift times for Ramadan',
        'Shift times that break the law are not saved',
        'Staffing can differ between weekdays and weekends',
      ],
      image: 'Rules panel with working limits and team rules',
    },
  ],

  stepsTitle: 'From a new team to a published roster',
  steps: [
    ['Set up the team', 'Add employees, shift times and the staffing for weekdays and weekends.'],
    [
      'Build the month',
      'Press “Build roster” and watch the cells fill in the order the algorithm used.',
    ],
    ['Review and publish', 'Change what you like, then publish so every employee can see it.'],
    [
      'Handle requests',
      'Approve leave and withdrawals, and print the roster or export it to Excel.',
    ],
  ],

  employeeTitle: 'Employees see their next shift on their phone',
  employeeLead: 'One screen, designed for phones first, showing only what concerns the employee.',
  employeeCan: [
    ['My schedule', 'The next shift and its time, then the rest of the month.'],
    ['Leave', 'Pick the days and follow the supervisor’s reply in the same place.'],
    ['Withdraw', 'Pick the shift and add a reason if needed.'],
    ['Swap', 'Pick a colleague and one of their shifts, then the supervisor approves.'],
  ],
  scheduleImage: 'Employee schedule on a phone with the next shift and the rest of the month',
  formImage: 'Withdrawal form on a phone',

  rulesTitle: 'The rules and where each one comes from',
  rulesLead:
    'Legal limits come from the Labour Law text published by the Bureau of Experts at the Council of Ministers. Everything else is a team setting.',
  rulesHead: ['Rule', 'Limit', 'Source'],
  lawRules: [
    ['Actual working hours', '8 hours a day or 48 a week', 98],
    ['Ramadan working hours for Muslims', '6 hours a day or 36 a week', 98],
    ['Continuous work', '5 hours, then a break of at least 30 minutes', 101],
    ['Time at the workplace', '12 hours a day', 101],
    ['Weekly rest', 'At least 24 consecutive hours', 104],
  ],
  settingRules: [
    ['Rest between two shifts', '11 hours, adjustable'],
    ['Working days in a row', '5 days, adjustable'],
    ['Nights per employee per month', '6 nights, adjustable'],
  ],
  article: (number) => `Article ${number}`,
  setting: 'Team setting',
  lawNote: 'Text read on 30 December 2026. This tool helps with planning and is not legal advice.',
  lawLink: 'Law text at the Bureau of Experts (Arabic)',

  questionsTitle: 'Common questions',
  questions: [
    [
      'Do I need an account to try it?',
      'No. You get a demo team with made-up names and can try both the supervisor and the employee role.',
    ],
    [
      'Who can see what I enter?',
      'No other visitor can. Everyone gets an isolated workspace that is deleted two days after it was last used. This is a demo, so please do not enter real employee data.',
    ],
    [
      'What if there are not enough employees?',
      'The system does not break rules to fill the roster. It spreads the shortage over the month and lists each short cell with its reason.',
    ],
    [
      'Does AI build the roster?',
      'No. The roster comes from a fixed algorithm that gives the same result for the same seed. A language model only turns a written rule into a draft for the supervisor to review, and everything else works without it.',
    ],
    [
      'How does it handle Ramadan?',
      'It suggests the dates from the Umm al-Qura calendar and uses Ramadan times and limits on those days. Check the dates against the official announcement.',
    ],
  ],

  builtTitle: 'Technology',
  builtLead:
    'A separate front end and API, a roster algorithm that does not depend on the framework, and tests that cover the rules and visitor isolation.',

  closingTitle: 'Try it with a ready team',
  closingLead:
    'Start as the supervisor, then open the employee screen beside the roster and watch a change arrive.',
};
