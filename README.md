# TypeStorm – Typing Speed Racer

**Ready, Set, Type!**

This repository contains both the **TypeStorm Web Racing Application** (`website/`) and the **TypeStorm Java Swing Desktop Application** (`src/`).

---

## 1. TypeStorm Web Application (`website/`)

A neon racing-themed typing speed game featuring:
- **Dark & Light Themes** persisted across sessions
- **Two Practice Modes:**
  - **Timed Practice:** 30, 60, 90, and 120 seconds with `3-2-1-GO!` countdown and auto-submit on expiry
  - **Free Practice:** Unlimited time with elapsed `MM:SS` timer, seamless multi-lap chaining, and `SUBMIT RACE` anytime
- **6 Racing Vehicles & Custom Paint Liveries:** Supercar, Speedboat, Motorcycle, Formula Car, Aircraft, and Spaceship with 7 selectable neon paint finishes
- **Daily Racing Challenge & Difficulty Levels:** Easy, Medium, and Hard passages plus a daily challenge target
- **Typing Streaks, Trophies, Achievements & Race Replay:** Consecutive 90%+ accuracy streak tracking, performance chart, 6 collectible trophies, 6 achievement badges, recorded race replay playback, granular sound settings, profile reset confirmation, and CSV leaderboard export
- **Persistent Championship Storage:** Stored locally via the Node.js backend (`website/server.js`, `website/data/leaderboard.json`, `website/data/profiles.json`)

### Run the Website
```bash
cd website
node server.js
```
Open `http://localhost:3000` in your browser.

---

## 2. TypeStorm Java Swing Desktop Application (`src/`)

A minimal-aesthetic Java Swing desktop typing racer featuring Home, Typing Test (60-second countdown, live WPM, accuracy, soft green/red character highlighting, early `Submit`), Results, and persistent local Leaderboard (`data/leaderboard.txt`).

### Compile & Run the Desktop App
```bash
javac --release 17 -encoding UTF-8 -d out src/typestorm/Main.java src/typestorm/model/*.java src/typestorm/util/*.java src/typestorm/ui/*.java src/typestorm/ui/components/*.java
java -cp out typestorm.Main
```
