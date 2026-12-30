# Design

How Munawaba is put together, and why. The drawings are SVG files in [`diagrams`](diagrams).

1. [The problem](#the-problem)
2. [Scope](#scope)
3. [Use cases](#use-cases)
4. [User flow](#user-flow)
5. [Requests](#requests)
6. [Data model](#data-model)
7. [Architecture](#architecture)
8. [Building a month](#building-a-month)
9. [Working time rules](#working-time-rules)
10. [Screens](#screens)
11. [Decisions](#decisions)
12. [Known limits](#known-limits)

## The problem

A team that works around the clock needs a roster every month. Someone has to cover every shift, keep enough rest between shifts, share nights and weekends fairly, and respect leave. By hand in a spreadsheet, one late change can break a rule somewhere else without anyone noticing.

Munawaba answers three questions:

- Who works when, with every shift covered?
- What breaks if I change this cell?
- Who can replace this person with the smallest change to everyone else?

## Scope

| Included                                          | Left out                        |
| ------------------------------------------------- | ------------------------------- |
| One team, three shifts a day, one month at a time | Several branches or departments |
| Manual edits with a warning before the choice     | Attendance and time clocks      |
| Leave, withdrawal and swap requests               | Payroll and overtime pay        |
| Ramadan hours                                     | Official integrations           |
| Arabic and English, print and Excel               | Phone notifications             |

## Use cases

![Use case diagram](diagrams/use-cases.svg)

| Role       | Can                                                                     | Cannot                                |
| ---------- | ----------------------------------------------------------------------- | ------------------------------------- |
| Supervisor | Manage the team and its rules, build, edit, publish, decide on requests | Send a request as an employee         |
| Employee   | See the published roster, ask, and cancel their own pending request     | See a draft, or decide on any request |
| Visitor    | Try both roles in a private team that is removed after 48 hours         | Reach another visitor's team          |

## User flow

![User flow of the supervisor and the employee](diagrams/user-flow.svg)

An approved change appears on the other screen within a few seconds, without a reload.

## Requests

![States of a request](diagrams/request-states.svg)

| Kind       | What approval does                                                 |
| ---------- | ------------------------------------------------------------------ |
| Leave      | Frees every shift in the period and covers each one                |
| Withdrawal | Frees one shift and covers it                                      |
| Swap       | Exchanges two shifts, and warns first if either side breaks a rule |

The supervisor sees the suggested replacement and the reason for it before approving. If nobody fits, the reasons are listed and the shift can be left open.

## Data model

![Entity relationship diagram](diagrams/data-model.svg)

- `visitor_id` is repeated on every module table, so each query is limited to one workspace without a join.
- A day off is the absence of an assignment. It is not stored.
- `locked` marks a cell the supervisor set by hand. Building the month again keeps it.
- `version` grows with every change to the team. Open screens compare it to know when to reload.

## Architecture

![System architecture](diagrams/architecture.svg)

| Part     | Responsibility                                          |
| -------- | ------------------------------------------------------- |
| Angular  | Screens, both languages, replay of the build steps      |
| Laravel  | Access, validation, transactions, export                |
| Planning | Rules, building the month, finding replacements         |
| MySQL    | One set of tables per module, SQLite during development |

## Building a month

1. **Fill.** Take the days in order. In each day, start with the shift that has the fewest people available, and give it to the person under the least strain.
2. **Repair.** When nobody is available, move one existing shift to free someone.
3. **Spread.** If there are not enough people, spread the shortage over the month instead of leaving it all at the end.
4. **Balance.** Exchange shifts between two people while that makes nights, weekends and totals fairer.

Every step is checked against the rules before it is kept. The search stops at a time limit and returns the best legal roster it has. Cells that stay short are listed with the rules that blocked them.

The answer includes the steps in the order they happened. The grid replays those steps, so the animation shows the real work.

## Working time rules

The limits come from the Saudi Labour Law as published by the Bureau of Experts.

| Rule                                                        | Article |
| ----------------------------------------------------------- | ------- |
| Daily or weekly working hours, and shorter hours in Ramadan | 98      |
| Breaks, and the longest stay at the workplace               | 101     |
| Weekly rest                                                 | 104     |

Rest between two shifts, days in a row and monthly nights are settings of the team. They are not presented as legal limits.

## Screens

| Screen      | On a computer                                  | On a phone                                                       |
| ----------- | ---------------------------------------------- | ---------------------------------------------------------------- |
| Roster      | The whole month with letters, panels beside it | The whole month by color, then seven days at a time with letters |
| My schedule | Calendar and list of days                      | The same, with the next shift first                              |

- Shift colors move from light to dark as the day does, and each has a letter or a name, so color is never the only sign.
- The grid works with the arrow keys.
- The replay is skipped for people who prefer reduced motion.
- Arabic is laid out from right to left, English from left to right, from the same components.

## Decisions

| Decision                                | Reason                                              | Cost                                   |
| --------------------------------------- | --------------------------------------------------- | -------------------------------------- |
| Build the roster on the server          | One set of rules for building, editing and requests | Needs a connection                     |
| Write the planner without the framework | Rules can be tested alone, without a database       | Data is converted in and out           |
| Poll a version number                   | Works on ordinary hosting, with no socket server    | A change takes a few seconds to appear |
| Give each visitor a private team        | Anyone can try everything without signing up        | Expired teams need cleaning            |
| Store only a hash of each token         | A copy of the database does not open any workspace  | A lost token cannot be recovered       |
| Treat written rules as drafts           | The supervisor accepts each one before it counts    | One more step                          |

## Known limits

- The result is a fair roster, not a proven best one.
- One roster covers one team. A person cannot belong to two teams.
- Written rules need a language model key. Without it, rules are added from the form.
