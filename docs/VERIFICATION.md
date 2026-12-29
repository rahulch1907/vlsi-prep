# V101 release and verification

V101 packages the V100 interview experience for an independent GitHub repository. The UI and question count stay the same. The package separates the public web client from Firebase project settings, supports GitHub Pages subdirectories, adds a privacy page, and replaces the previous host-specific transfer with portable backups.

## V101 button check · 29 December 2026

**Fixed in this copy.** The Coding desk updated its result card, then tried to scroll to a label removed in an earlier layout change. That interrupted the status and review counter after **Run tests** and **Finish interview**. The editor now updates the status and review counter first, then scrolls to the current feedback card. The offline file inventory has also been rebuilt.

A new regression test in [coding101.cjs](../tests/coding101.cjs) covers a failing submission followed by a successful manual or timed finish in all four careers. Run it with `node tests/coding101.cjs`. To spot-check manually, open the Coding desk with a fresh guest profile. Run an incomplete solution, confirm that Review increases, then use the reference solution and finish a timed interview. Confirm the score, status and review count agree without refreshing.

| Check on the corrected version | Observed result |
| --- | --- |
| Navigation | 23 destinations opened in each of four career modes in a simulated browser environment |
| Button sweep | 431 action paths across 301 distinct action names completed without an uncaught error in the guest workspace |
| Selection menus | 53 selections across 41 picker controls, including exercise, role, topic, company and date controls |
| Longer workflows | 22 scenarios passed, including notes, personal questions, completion, calendar, mock replay, revision, reports, whiteboard, drills, import, search, theme and sidebar controls |
| Exercise execution | One reference exercise per format per career passed in all 40 combinations. The Regex check ran the shipped pattern code in an isolated Node worker. |
| Chrome | At 390 px, the sidebar backdrop dismissed the drawer, the review count updated and a timed exercise returned to its results. On desktop, the saved count persisted and a second exercise selected from the dropdown updated it again. |

The sweep used synthetic data and simulated browser events. It checks representative paths and includes repeated controls in different contexts. It does not certify every possible input, permission or device. Download actions were checked in the simulation. Physical microphone recording, actual file saving, real account sign-in, live two-device sync and GitHub deployment still need the checks below. The Firebase code and rules are unchanged from the original V101 release. The emulator results below are from the original release check.

## Checks included

| Area | Coverage |
| --- | --- |
| Application | 35 local Node.js suites for bank coverage, coding, assessments, replays, revision, reports, backup validation, sidebar behavior, guest mode and deployment |
| Offline support | A simulated service worker verifies 152 static resources, checks file contents, tests both a site root and a project path and preserves other projects' caches |
| Firebase | 4 emulator suites cover access rules, two simulated devices using one account, peer sessions and a synthetic load exercise |
| Peer sessions | The same Firebase room adapter as the website handles a host, a partner and an excluded third account. Tests verify cues, a response signal, a grade, a new turn, an account change and cleanup. |
| Synthetic load | 100 simulated students perform 200 workspace writes with verified readback. The same students then form 50 concurrent pairs and exchange feedback. |
| Native reference checks | 5,199 Python, Tcl, Perl and shell examples and 576 command pipeline cases |
| Browser review | Desktop dashboard and layout practice, plus the dashboard and interview studio at a simulated 390 px mobile width |
| GitHub | Local workflow syntax and consistency checks. GitHub runs the workflows in the destination repository after you push. |

Some retained tests focus on an earlier subset of questions or workflows. The current full-bank checks count 9,244 distinct opening questions. Evaluation and deck checks support practice and can be wrong. Emulator results are functional tests on one machine. They do not measure real user capacity, Firebase quotas, mobile network latency or billing.

## Reproduce locally

Use Node.js 24 with npm. The main directory requires no dependency installation.

```sh
npm run check
npm test
npm run build:pages
npm run start:pages
```

Open [the local project preview](http://127.0.0.1:8080/vlsi-prep/). Press Ctrl+C when finished. The checked-in site serves guest practice by default. The Pages build uses a local Firebase configuration if supplied.

### Firebase tests and rebuild

Install Java 25 and check that `java -version` shows version 25. The Firebase CLI downloads the database emulator on first use. Internet access is needed for package installation and that download.

```sh
npm ci --prefix firebase88
npm run test:firebase
```

The CLI starts a local Realtime Database emulator on `127.0.0.1:9188` using `demo-vlsiprep`. The tests clear their synthetic data between suites. Denied operations are deliberate assertions. Check the final exit status. No Google sign-in or production project is needed for these tests.

When editing `firebase88/src/`, run `npm run build:firebase` and commit the rebuilt browser client and worker together. When editing HTML, CSS, JavaScript, assets or the service worker template, run `npm run build`. Use `npm run check` to catch stale caches. The deploy job validates the checked-in client before building.

### Additional reference checks

On a trusted Linux checkout with Python 3, Tcl, Perl, Bash and standard shell utilities, run the commands below. These scripts execute fixed reference solutions shipped with this project. Review any changes to those fixtures before running them.

```sh
python3 tests/crosscheck.py
python3 tests/pipelines.py
```

## Checks on your deployed URL

Use test accounts and invented answers. These steps need the actual hosting address and physical devices.

- [ ] **GitHub deployment** · Confirm **Verify VLSI Prep** and **Deploy Pages** finish successfully. The destination opens with V101 in the sidebar. Share site keeps the full project path.
- [ ] **One account, two devices** · Sign in with Google on a laptop and phone. Create a uniquely named note on the laptop. Check it on the phone, mark a question complete there and confirm the laptop receives it.
- [ ] **Offline recovery** · Open the same workspace online first. Enable offline access on a trusted device, wait until ready, go offline and save an edit. Reconnect and confirm the edit arrives. Try two conflicting changes on a disposable note and verify the conflict choice.
- [ ] **Account isolation** · Sign out and open guest practice. Then sign in as a second student. The first student's notes must stay hidden. Sign back in and check the original workspace.
- [ ] **Peer interview** · Use separate Google accounts and a new invitation. Advance a turn, mark an answer spoken, send feedback, then exit. Confirm the partner sees the room end. Use a separate voice call.
- [ ] **Mobile and audio** · Test a physical Android phone and iPhone if available. Open the sidebar and tap outside it. Test microphone denial and permission, record a short answer, replay it, download it and play the file outside the app.
- [ ] **Offline installation** · Install from the new URL on a supported device. After the initial online load, restart offline and open an exercise. Reconnect to confirm updates. A previous installation remains tied to its original URL.
- [ ] **Portability** · Export a test workspace and a PDF report. Restore the backup into a disposable browser profile and check notes, progress and saved answers.
- [ ] **Operator access** · Check a synthetic report from a student account in the owner dashboard. Confirm a student cannot open owner-only views. Confirm the published privacy contact works.
