# TypeStorm – Typing Speed Racer

**Ready, Set, Type!**

This repository contains both the **TypeStorm Web Racing Application** (`website/`) and the **TypeStorm Java Swing Desktop Application** (`src/`).

---

## 1. TypeStorm Web Application (`website/`)

A neon racing-themed timed typing speed game with:
- **Dark & Light Themes** persisted across sessions
- **6 Racing Vehicles & Environments:** Supercar Race, Speedboat Race, Motorcycle Race, Formula Race, Air Race, and Space Race
- **Timed Practice Modes:** 30, 60, 90, and 120 seconds (Sentence, Paragraph, Random Text)
- **Live Typing Race Track:** Real-time character highlighting, live WPM & accuracy telemetry, animated Canvas race environments driven by typing speed, and `SUBMIT RACE` / auto-timeout handling
- **Typing Streaks, Player Profiles & Achievements:** Consecutive 90%+ accuracy streak tracking, performance chart over time, race history, and 6 unlockable badges
- **Persistent Championship Leaderboard:** Stored in `website/data/leaderboard.json` and `website/data/profiles.json` via the Node.js backend (`website/server.js`)

### Run the Website
```bash
cd website
node server.js
```
Open `http://localhost:3000` in your browser.

---

## 2. TypeStorm Java Swing Desktop Application (`src/`)

A minimal-aesthetic Java Swing desktop typing racer featuring:
- Home, Typing Test (60-second countdown, live WPM, accuracy, soft green/red character highlighting, early `Submit`), Results, and persistent local Leaderboard (`data/leaderboard.txt`)

### Compile & Run the Desktop App
```bash
javac --release 17 -encoding UTF-8 -d out src/typestorm/Main.java src/typestorm/model/*.java src/typestorm/util/*.java src/typestorm/ui/*.java src/typestorm/ui/components/*.java
java -cp out typestorm.Main
```
