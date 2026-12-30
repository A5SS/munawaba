# Munawaba

Monthly shift rosters. A supervisor builds the month in one step, edits it by hand and publishes it. An employee sees their own shifts on the phone, asks for leave, withdraws or swaps. Arabic by default, with a full English version.

![A warning appears before a shift that breaks a rule is chosen](public/screens/en/edit.webp)

All names and data in the demo are made up.

## Design

The [design document](docs/design.md) covers the scope, the use cases, the data model, how a month is built, and the reason behind each main decision.

| Drawing                                            | Shows                                           |
| -------------------------------------------------- | ----------------------------------------------- |
| [Use cases](docs/diagrams/use-cases.svg)           | What each role can do                           |
| [User flow](docs/diagrams/user-flow.svg)           | One month, from building to an approved request |
| [Request states](docs/diagrams/request-states.svg) | How a request ends                              |
| [Data model](docs/diagrams/data-model.svg)         | Tables, keys and relations                      |
| [Architecture](docs/diagrams/architecture.svg)     | Browser, API and data                           |

![Entity relationship diagram](docs/diagrams/data-model.svg)

## Run it

Needs Node 22.22, 24.15 or 26 and the [projects-api](../projects-api) server running on `http://localhost:8000`.

```bash
npm install && npm start
```

Open `http://localhost:4600`. The first visit creates a private demo team, with no sign-up.

```bash
npm test
npm run lint
npm run build
```

## Structure

| Folder        | Holds                                                   |
| ------------- | ------------------------------------------------------- |
| `core`        | API access, workspace session, calendar, change polling |
| `roster`      | The month grid, manual edits, build replay and status   |
| `panels`      | Requests, staff, shifts and rules beside the grid       |
| `my-schedule` | The employee screen                                     |
| `home`        | The introduction page                                   |
| `i18n`        | Arabic and English texts, checked for matching keys     |

The roster is built on the server. The grid replays the steps the algorithm really took, in order, and skips the replay when the visitor prefers reduced motion. Both roles poll a small version number, so an approved change appears on the other screen within a few seconds.

Set the API address in `src/environment.ts` before a production build.

© 2026 Abdullah Al-Omrani. All rights reserved. Almarai is used under the SIL Open Font License.
