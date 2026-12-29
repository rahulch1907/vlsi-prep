# VLSI Prep · V101

**An interview practice workspace for PDK, physical verification, analog and device engineering.** Built by Chinta Rahul Reddy with HTML, CSS and JavaScript.

[Get started](START-HERE.md) · [Google sign-in and sync](docs/FIREBASE.md) · [Release checks](docs/VERIFICATION.md) · [Privacy](dist/privacy.html)

![Dark V101 dashboard with a layout versus schematic interview drill and preparation overview](docs/images/dashboard.jpg)

## Try an interview

1. Select **Fresher**, **Engineer**, **Senior Engineer** or **Manager**. Choose a role to narrow your practice.
2. Open **Dashboard → Open studio**. Answer six turns with a PDK engineer, verification lead and hiring manager. Explain what you would check first and what would change your conclusion.
3. Review the follow-ups, compare your confidence with the evaluation, then record a correction in the mistake notebook.
4. Revisit missed questions through smart revision. Export your weekly report or a workspace backup when you need a copy.

The question bank contains **9,244 distinct opening questions**, including device physics and analog simulation. There are **3,000 coding exercises** and **96 company profiles**. Company scenarios are original practice material. Scores, follow-ups and readiness estimates use local rules and your own ratings. They do not predict hiring decisions.

| Career track | Questions |
| --- | ---: |
| Fresher | 2,386 |
| Engineer | 2,536 |
| Senior Engineer | 2,436 |
| Manager | 1,886 |

## Practice with evidence

In **Layout & rules**, measure a violation, propose a repair and defend its trade-offs. Try DRC, LVS, ERC, extraction and deck reviews across SVRF, ICV runsets and PVL. The exercises use interview simulations. No commercial EDA software is required.

![An interactive reentrant notch problem in the Fresher track with a layout diagram and repair constraints](docs/images/layout.jpg)

## Run locally

Use Node.js 24. From the directory containing this README, run the following command.

```sh
npm start
```

Open [the local dashboard](http://127.0.0.1:8080/). Guest practice works without installing packages. Keep the terminal open until you finish. Use Ctrl+C to stop it.

| Command | Result |
| --- | --- |
| `npm run check` | Verify the offline inventory against the files in `dist/` |
| `npm test` | Run local application and release checks |
| `npm run build` | Refresh `dist/sw85.js` after changing public files |
| `npm run build:pages` | Generate a separate static website in `.pages/` |
| `npm run start:pages` | Preview that build at [a project URL](http://127.0.0.1:8080/vlsi-prep/) |
| `npm run test:firebase` | Run the [database emulator suites](docs/VERIFICATION.md) after installing their dependencies |

## Deploy on GitHub

Follow [START-HERE.md](START-HERE.md) to push the source and run the manual **Deploy Pages** workflow. Choose **guest** for device-local practice or **firebase** for Google sign-in, automatic account sync, reports and paired sessions. The source contains no production project configuration. [Connect an existing Firebase project](docs/FIREBASE.md) before choosing **firebase**.

New recordings stay with the student. **Download a recording before leaving the activity** to keep it. Keep company data, proprietary decks, student information and backups out of the repository.

## Project map

| Path | Purpose |
| --- | --- |
| [dist](dist/) | Deployable site, editable JavaScript, CSS, questions, app icons and local assets |
| [editorial](editorial/) | Source material and fixtures for interview exercises |
| [firebase88](firebase88/) | Optional Firebase client source, lockfile, example settings and access rules |
| [worker](worker/) and [scripts](scripts/) | Offline worker template, build, preview and test commands |
| [tests](tests/) | Application regression tests and reference checks |
| [.github/workflows](.github/workflows/) | Automated verification and manual Pages deployment |

Numbered filenames preserve existing storage formats and module dependencies. The complete application is V101. [Release notes](docs/VERIFICATION.md) cover hosting changes, test limits and live-device checks.

## Ownership

© 2027 Chinta Rahul Reddy’s VLSI Prep. All rights reserved for original material. See [LICENSE](LICENSE), [third-party notices](THIRD_PARTY_NOTICES.md) and [security guidance](SECURITY.md).
