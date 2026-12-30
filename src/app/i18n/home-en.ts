import type { homeAr } from './home-ar';

export const homeEn: typeof homeAr = {
  title: ['Three shifts a day.', 'One fair roster.'],
  lead: 'Munawaba builds the whole month, finds a replacement when someone withdraws, and puts the roster on every employee’s phone.',
  trySupervisor: 'Enter as supervisor',
  tryEmployee: 'Enter as employee',
  shiftsLabel: 'Today’s shifts in the demo team',
  shiftNames: { morning: 'Morning', evening: 'Evening', night: 'Night' } as Record<string, string>,
  hours: (from: string, to: string) => `${from} – ${to}`,
  now: 'Now',

  paperTitle: 'One cell changes and the whole roster suffers',
  paperText:
    'Who can cover? Have they rested? How many nights have they worked? Then a message to everyone with the new version. Munawaba answers all of it before you approve the change.',
  paperImage: 'A paper shift roster on a supervisor’s desk with cells crossed out and corrected',

  month: [
    [
      'Scroll, and the month fills in',
      'Fourteen employees, three shifts every day, and rest counted before and after each one.',
    ],
    [
      'Five nights at most',
      'Everyone works four or five. Only Reem has none, because the supervisor set it that way.',
    ],
    ['Weekends for everyone', 'Five Friday and Saturday shifts each, with no exceptions.'],
  ],

  coverTitle: 'Badr withdrew from Wednesday night. Who covers?',
  coverLead: 'You are the supervisor now. Pick a name from the team.',
  coverAnswers: {
    best: [
      'Yasser is the best fit',
      'Free, well rested, and with the fewest nights of those available. Munawaba suggests this name first.',
    ],
    more: [
      'Hind can cover',
      'Free and well rested, but others have worked fewer nights this month.',
    ],
    rest: [
      'Khalid would not rest',
      'The night ends at 07:00 and the next shift starts eight hours later. This team’s limit is 11 hours.',
    ],
    exempt: [
      'Reem does not work nights',
      'The rule is saved in the team settings, so Munawaba never suggests Reem for a night.',
    ],
    busy: [
      'Fahad works that day',
      'There is already a shift on Wednesday, and nobody gets two in one day.',
    ],
  },

  sectorsTitle: 'For workplaces that never close',
  sectors: [
    [
      'Hospitals',
      'Round-the-clock cover for each ward, with nights shared evenly across the staff.',
    ],
    ['Hotels', 'Different staffing for weekdays and weekends, to match the front desk.'],
    ['Factories', 'Enough rest between shifts, and a warning before any shift that cuts into it.'],
    ['Security', 'No night shift is left short without the supervisor seeing why.'],
  ],

  tourTitle: 'Everything a supervisor needs',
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

  employeeTitle: 'Wake up knowing when you work',
  employeeLead:
    'The next shift is the first thing they see. The same screen is where they ask for leave, withdraw or swap with a colleague.',
  phoneImage:
    'A phone on a bedside table before sunrise showing an employee’s schedule and next shift',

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

  closingTitle: 'Next month starts here',
};
