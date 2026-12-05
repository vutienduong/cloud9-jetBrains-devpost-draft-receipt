# Draft Receipt

**Know which game took a pick off the board, and why your next lineup fits the plan.**

Draft Receipt is an offline, pre-match replay exercise for two coaches planning Game 3 of a fictional hard-Fearless series. Pick history behaves like an audit log: either team's previous picks are locked, previous bans expire, and current-game bans apply. Five independent role slots are a simplified scenario constraint, not a complete draft simulator.

## Try it

Requires **Node.js 20+**. No dependencies, API keys or hosting account.

```sh
npm test
npm start
```

Open **http://127.0.0.1:4175**. To replay the main flow:

1. Open the Game 2 evidence or search **Iris Bolt**. The history identifies **Forge / MID / Game 2**, with the source path.
2. Deliberately select Iris Bolt for Plan A's MID. The row explains why the choice is unavailable and comparison/export pauses. Restore **Prism Vale**.
3. Compare the original aggressive A vs. late-oriented B. Put initiation and early pressure at **0**, late pressure at **5**. B becomes the better fit under the new coach assumptions; the app does not claim that B will win.
4. Export a receipt. It contains the synthetic source picks, current bans, lineups, inputs, criteria, weighted sums, and the result. No timestamp is included; the same scene yields the same JSON.
5. Independently replay the exported receipt with Python **3.10+**:

```sh
python3 tools/check_receipt.py ~/Downloads/draft-receipt-game-3.json
curl -fsS http://127.0.0.1:4175/api/reference-receipt -o reference.json
python3 tools/check_receipt.py reference.json
```

This verifies internal consistency using the data inside the receipt; it does not independently authenticate the source.

## Methodology and limits

The legality check and rubric are separate: the app never recommends between two alternatives unless both are legal. Each fictional champion has fixed example trait ratings (0–5); the coach sets each priority weight (0–5). We sum each lineup's five role ratings per trait, multiply by the trait weights, and add the three amounts. This is not a model, a win-probability prediction, an automated draft picker, a gameplay integration, or a live coaching overlay. No Riot assets, official roster, match history, or GRID feeds ship with this project. Original CSS and fixtures only; no logos or copyrighted music.

## Verified locally

- Seven Node tests: provenance, bans, lineup gates, ranking reversal, invalid input and deterministic export.
- Chromium: searched Iris Bolt, confirmed the Game 2 evidence and illegal-pick gate, changed weights until Plan B won, downloaded the receipt, and reset. No page errors and no horizontal overflow at 390 px. Python replay of that downloaded receipt verified A=30, B=120, result B.

## JetBrains development evidence

- JetBrains PyCharm Community 2025.2.5 could be installed, but its formatter could not launch in the current cloud environment because creation of its required Unix-domain socket was denied. Do not claim successful use of PyCharm.
- The repo includes an actual JetBrains HTTP Client suite, `tools/draft-receipt.http`, for the coach desk and a reproducible reference-receipt endpoint. With a supported JDK and the [official JetBrains HTTP Client CLI](https://www.jetbrains.com/ijhttp/download/), run `ijhttp tools/draft-receipt.http` while the app is running. The same requests can run inside a supported JetBrains IDE with its HTTP Client. **Verified:** IntelliJ HTTP Client CLI 2026.3 (build 263.7307.353, Temurin JDK 25.0.5.1), 2 requests / 0 failing tests on loopback, checking the rendered desk and independently recomputing the reference score. A genuine IDE/Air/Junie development contribution and its evidence are preferable before submission; do not assume a CLI verification alone satisfies the contest gate.
- Development used AI assistance. No AI model is called in the app.

See [submission plan](SUBMISSION.md) for what remains. Sources: [contest rules](https://cloud9.devpost.com/rules), [Riot general developer policies](https://developer.riotgames.com/policies/general), and [Riot League of Legends developer policy](https://developer.riotgames.com/docs/lol). This is strictly a fictional pre-match prototype. Before any public release, review the applicable organizer/platform requirements and get the necessary approval; the offline exercise does not establish Riot-policy clearance.
