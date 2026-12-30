import type { homeAr } from './home-ar';

export const homeEn: typeof homeAr = {
  title: 'The shift roster is ready before the month begins',
  lead: 'Munawaba shares shifts fairly across your team, suggests a replacement when someone withdraws, and puts the roster on every employee’s phone.',
  trySupervisor: 'Enter as supervisor',
  tryEmployee: 'Enter as employee',
  noSignUp: 'A ready team to try. No sign-up.',
  replay: 'Play again',
  replayNote: 'A full month for a demo team of 14.',

  paperTitle: 'A paper roster struggles with the first withdrawal',
  paperText:
    'One cell changes and everything follows. Who can cover? Have they rested? How many nights have they worked this month? Then everyone needs a message with the new version.',
  paperAnswer:
    'Munawaba keeps track of the rules and answers these questions before you approve any change.',
  paperImage: 'A paper shift roster on a supervisor’s desk with cells crossed out and corrected',

  sectorsTitle: 'For workplaces that never close',
  sectorsLead:
    'Any team that works mornings, evenings and nights needs a clear roster that treats everyone fairly.',
  sectors: [
    [
      'Hospitals',
      'Round-the-clock cover for each ward, with nights shared evenly across the staff.',
    ],
    ['Hotels', 'Different staffing for weekdays and weekends, to match the front desk.'],
    ['Factories', 'Enough rest between shifts, and a warning before any shift that cuts into it.'],
    ['Security', 'No night shift is left short without the supervisor seeing why.'],
  ],

  balanceTitle: 'Fairness you can see',
  balanceLead:
    'Night and weekend shifts for each employee in the month shown at the top of this page. The gap between most and least is one shift.',
  balanceExempt: 'No nights',

  requestTitle: 'Someone withdrew? The replacement is in front of you',
  requestLead:
    'The request arrives with the people who can cover and the reason for each. Approve once: two schedules change and the rest stay as they are.',
  requestImage: 'Supervisor screen with a withdrawal request and suggested replacements',
  changedImage:
    'The replacement’s phone showing that their schedule changed, with the new shift marked',

  tourTitle: 'Everything a supervisor needs',
  tourLead: 'The roster stays in the middle and each tool opens beside it.',
  tour: [
    {
      name: 'Editing',
      title: 'A warning before you choose',
      text: 'Open any cell to see what each shift would mean for the employee. You decide, with the reason in front of you.',
      points: [
        'Article number with every legal limit',
        'Your edits stay in place when you rebuild',
      ],
      image: 'Cell editor with a warning that names the broken rule',
    },
    {
      name: 'Rules',
      title: 'Your team’s rules as they are',
      text: 'Exempt someone from nights, fix a day off for another, or set the most nights anyone works in a month.',
      points: [
        'A rule for everyone or one employee',
        'Staffing can differ between weekdays and weekends',
      ],
      image: 'Rules panel with working limits and team rules',
    },
    {
      name: 'Ramadan',
      title: 'Ramadan on its own hours',
      text: 'Turn on Ramadan hours and shift times and working limits change on those days only.',
      points: ['Suggested dates from the Umm al-Qura calendar', 'Separate times for each shift'],
      image: 'Rules panel with Ramadan hours turned on and dated',
    },
    {
      name: 'Printing',
      title: 'One copy for the wall, one for the files',
      text: 'Print the month on a single page, or export it to Excel for anyone who needs it.',
      points: ['Landscape A4 page', 'Night and weekend totals for each employee'],
      image: 'The month ready to print on one page',
    },
  ],

  employeeTitle: 'The next shift in every employee’s pocket',
  employeeLead:
    'They open the phone and know when they work and when they rest, and ask for what they need without calls or messages.',
  employeeCan: [
    ['Schedule', 'The next shift and its time, then the rest of the month.'],
    ['Leave', 'Pick the days and follow the supervisor’s reply in the same place.'],
    ['Withdraw', 'Pick the shift and add a reason if needed.'],
    ['Swap', 'Pick a colleague and one of their shifts, then the supervisor approves.'],
  ],
  phoneImage:
    'A phone on a staff room bench showing an employee schedule, beside a uniform shirt and keys',

  rulesTitle: 'Labour Law counted in every shift',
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

  stepsTitle: 'Four steps to a published roster',
  steps: [
    ['Set up the team', 'Add employees, shift times and the staffing for weekdays and weekends.'],
    ['Build the month', 'Press “Build roster” and watch the cells fill in.'],
    ['Review and publish', 'Change what you like, then publish so every employee can see it.'],
    ['Handle requests', 'Answer leave, withdrawals and swaps from one list.'],
  ],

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
      'How does it handle Ramadan?',
      'It suggests the dates from the Umm al-Qura calendar and uses Ramadan times and limits on those days. Check the dates against the official announcement.',
    ],
  ],

  closingTitle: 'Build your next month now',
  closingLead: 'Enter with a ready team, press “Build roster” and watch the month fill in.',
};
