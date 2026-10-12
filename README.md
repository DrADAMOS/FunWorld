# FunWorld 🌍🎮

FunWorld is an offline-first Android educational games collection built with Kotlin, Jetpack/Android UI, and a local WebView-based activity engine.

The project combines original educational activities, puzzles, strategy games, science and creativity challenges, with a focus on simple interaction, child-friendly progression, Arabic/RTL support, and no dependency on online game content.

## ✨ Highlights

- 🎮 **74 educational activities and games**
- 📚 Multiple activity waves (G1–G4), each designed as original FunWorld implementations
- 🧩 **8 levels per new activity**
- 🧠 Mathematics, language, logic, science, geography, memory, creativity and strategy
- ♟️ Sudoku, Chess and Backgammon with dedicated game engines
- 🌙 Dark-first visual experience
- 🌐 Arabic / RTL-friendly interface
- 📱 Designed for Android phones and tablets
- 🔒 Offline-friendly: game content and activity logic are bundled locally
- 🚫 No external game CDN or remote game dependency
- 🛡️ WebView navigation is restricted to bundled app assets and cleartext traffic is disabled
- ♻️ Shared progression, completion and restart infrastructure

## 🎯 Activity Waves

### G1 — Original Activities

1. Math Factory
2. Letter Catcher
3. Shape Builder
4. Spot the Difference
5. Color Detective
6. World Explorer
7. Water Cycle
8. Royal Checkers

### G2 — Original Activities

1. Math Bakery
2. Number Train
3. Equation Builder
4. Logic Locks
5. Word Detective
6. Sentence Builder
7. Sound & Letter Hunt
8. Energy Lab
9. Eco Builder
10. Science Sorter
11. Map Explorer
12. Culture Quest

### G3 — Original Activities

1. Pipe Flow
2. Shadow Match
3. Tangram Studio
4. Pixel Artist
5. Rhythm Memory
6. Traffic Controller
7. Bridge Builder
8. Magnet Lab
9. Waterworks
10. Space Landing
11. Roman Numbers
12. Connect Four Mini

### G4 — Original Activities

1. Color Mixer
2. Animal Habitat
3. Food Chain
4. Solar System
5. Clock Workshop
6. Money Match
7. Fraction Pizza
8. Measure Lab
9. Direction Navigator
10. Find the Intruder
11. Animal Sounds & Facts
12. Pattern Orchestra

### Classic / Core Games

FunWorld also retains its original core activities together with:

- Sudoku
- Chess
- Backgammon

### Eight Additional Offline Activities

- Mancala — strategic pit-and-stone game against the computer
- Letter Tracing — practise tracing Arabic or English letters by touch
- Color by Number — fill numbered regions using the matching palette
- Human Body — match body parts and organs to their functions
- Tower of Hanoi — solve the disk-transfer puzzle with legal moves
- Shape Match — identify matching shapes with more choices at higher levels
- Number Sequence — infer the next number in a progressively harder pattern
- Word Scramble — choose the correct word from scrambled letters

## 🧱 Architecture

The application uses a local WebView activity layer with shared FunWorld infrastructure.

Important components include:

- `index.html` — main activity/navigation shell
- `funworld-engine.js` — registry, progression, UI helpers and shared activity infrastructure
- `activities/g1-original.js` — G1 activity implementations
- `activities/g2-original.js` — G2 activity implementations
- `activities/g3-original.js` — G3 activity implementations
- `activities/g4-original.js` — G4 activity implementations
- `more.js` — additional/core activities
- `games2.js` — Sudoku and Chess logic
- `backgammon.js` — local two-player Backgammon
- `games2.css` — Sudoku/Chess presentation
- `funworld-content-i18n.js` — offline gameplay/content localization for Arabic and English

Activities are registered through the shared FunWorld activity registry rather than requiring a separate Android Activity for every game.

## 🌐 Languages & Localization

FunWorld currently supports exactly two UI languages:

- 🇮🇶 Arabic — default/fallback language with RTL layout
- 🇬🇧 English — LTR layout

Localization is fully offline:

- Persistent language preference uses `funworld_language`
- First launch detects the device language; English is selected for English devices, otherwise Arabic
- `funworld-i18n.js` provides the language selector and core UI localization
- `funworld-content-i18n.js` localizes dynamically generated gameplay text across the original games, G1-G4, legacy activities, Sudoku and Chess
- Language changes reload the WebView so generated screens are rendered consistently in the selected language
- Gameplay boards that require fixed orientation (Chess, Sudoku, maps, directional games and mathematical expressions) are not blindly mirrored

No third language is exposed in the current UI.

## 🏆 Progression

FunWorld provides shared progression and completion infrastructure.

A completed activity can:

1. Finish the current challenge
2. Display the completion/win state
3. Record progress/rewards
4. Restart through **Again**
5. Generate or load a new challenge/set
6. Return safely to the activity/category navigation

Activity-specific state is kept separate where necessary. Sudoku and Chess use dedicated local storage keys.

## ♟️ Sudoku

The Sudoku implementation includes:

- 8 levels
- 4×4, 6×6 and 9×9 boards
- Generated puzzles
- Solver and uniqueness validation
- Notes
- Number pad
- Highlighting and conflict detection
- Undo
- Limited hints
- Exact completion checking
- Optional timer

## ♞ Chess

The Chess implementation includes:

- 8 progressive levels
- Legal move validation
- Check, checkmate and stalemate
- Castling
- En passant
- Promotion
- King-safety validation
- Learning/minichess levels
- Mate-in-one puzzles
- Full-board AI levels
- Local SVG chess pieces
- No external chess library or CDN

The chess engine also includes perft-oriented validation targets for standard opening positions.

## 🛠️ Development

### Requirements

Recommended development environment:

- Windows
- Android Studio
- JDK 21
- Android SDK
- Gradle wrapper included with the project
- Node.js for JavaScript syntax validation
- ADB for physical-device testing

The project is configured around the Android SDK installed on the development machine.

### Build

From the project root:

```powershell
.\gradlew.bat clean
.\gradlew.bat testDebugUnitTest
.\gradlew.bat assembleDebug
```

The debug APK is generated under:

```
app\build\outputs\apk\debug\app-debug.apk
```

### JavaScript validation

The activity JavaScript files can be checked with Node.js:

```powershell
node --check activities/g1-original.js
node --check activities/g2-original.js
node --check activities/g3-original.js
node --check activities/g4-original.js
node --check funworld-engine.js
node --check more.js
node --check games2.js
```

## 📱 Physical Android Device

Enable **Developer Options** and **USB debugging** on the Android phone.

Verify the device:

```powershell
& "H:\Android\Sdk\platform-tools\adb.exe" devices
```

Install the debug APK:

```powershell
& "H:\Android\Sdk\platform-tools\adb.exe" install -r "app\build\outputs\apk\debug\app-debug.apk"
```

Launch:

```powershell
& "H:\Android\Sdk\platform-tools\adb.exe" shell am start -n com.example.funworld/.MainActivity
```

For physical QA, test navigation, activity completion, **Again**, Back navigation, Arabic/RTL rendering, Sudoku, Chess, screen layouts and runtime stability.

## 🧪 Continuous Integration

GitHub Actions validates the project with:

- JavaScript syntax checks
- Gradle unit tests
- Debug build

The workflow is located at:

```
.github/workflows/g1-validation.yml
```

Passing CI is not considered a replacement for physical-device QA.

## 🎨 Design Principles

FunWorld aims to provide:

- Original activity concepts and artwork
- Clear educational goals
- Short, repeatable game sessions
- Progressive difficulty
- Large touch targets
- Responsive layouts
- Accessible contrast and readable typography
- RTL-aware Arabic UI
- Minimal dependencies
- Offline-friendly operation

## 🔐 Privacy & Connectivity

Game content and activity logic are designed to work locally. FunWorld does not require a remote game server or external game CDN to run the bundled activities.

Any future network-enabled feature should be isolated from the core offline game experience.

## 📁 Project Structure

```
FunWorld/
├── app/
│   └── src/main/
│       ├── assets/
│       │   ├── activities/
│       │   ├── index.html
│       │   ├── funworld-i18n.js
│       │   ├── funworld-content-i18n.js
│       │   ├── funworld-engine.js
│       │   ├── more.js
│       │   ├── games2.js
│       │   └── games2.css
│       └── java/
├── .github/
│   └── workflows/
├── gradle/
├── build.gradle.kts
├── settings.gradle.kts
└── README.md
```

## 🚧 Status

FunWorld is under active development. The current focus is expanding the original activity library, improving progression and game quality, and validating the complete experience on real Android hardware.

## 📜 Original Content

FunWorld activities are implemented as original FunWorld code and presentation. Educational inspiration from established children's learning-game patterns does not imply that FunWorld contains copied proprietary game implementations or artwork.

---

**FunWorld — Learn, Play, Discover. 🌍**


<!-- Activity icon audit: semantic SVG catalog pass 2026-10-02. -->
