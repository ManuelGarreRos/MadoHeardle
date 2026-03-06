# How This App Works

## Overview
This is a React + TypeScript clone of Heardle that uses a fixed local song list and the YouTube iFrame player.

Main runtime flow:
1. App picks a daily song from `songs`.
2. User listens to a short clip (`1s`, `2s`, `4s`, `7s`, `11s`, `16s`).
3. User either skips or submits a guess from search results.
4. Game ends when the user guesses correctly or reaches 6 tries.
5. Result screen shows the answer, allows copy/share of emoji score, and embeds the full YouTube video.

## Entry Points
- `src/index.tsx`
  - Initializes Google Analytics (`react-ga`).
  - Wraps app with `styled-components` `ThemeProvider`.
- `src/app.tsx`
  - Owns core game state and persistence.
  - Renders `Header`, `InfoPopUp`, and `Game`.

## Core State (`App`)
`App` stores:
- `guesses: GuessType[]` (array of guess rows)
- `currentTry: number` (0-based index)
- `selectedSong?: Song` (current pick from search)
- `didGuess: boolean` (whether answer was found)
- `isInfoPopUpOpen: boolean`

## Daily Song Selection
- `src/helpers/todaysSolution.ts`
- Start date is hardcoded: `4/15/2022`.
- Index = days since start date.
- Daily song = `songs[index % songs.length]`.

This means songs loop once the list ends.

## Gameplay Flow
- `src/components/Game/index.tsx`
  - If `didGuess === true` or `currentTry === 6`, show `Result`.
  - Otherwise render:
    - 6 guess rows (`Guess`)
    - hidden/controlled YouTube clip player (`Player`)
    - searchable input (`Search`)
    - `Skip` and `Submit` buttons

### Player Logic
- `src/components/Player/index.tsx`
- Uses hidden `react-youtube` player (0x0 iframe).
- Play lengths from `src/constants/playTimes.ts`.
- On play:
  - starts YouTube playback
  - polls current time every 250ms
  - pauses and seeks to 0 when allowed clip time is reached

### Search + Guess
- `src/components/Search/index.tsx`
- `searchSong()` filters local `songs` by artist/title substring (case-insensitive), sorted by artist, max 5 results.
- Selecting a result sets `selectedSong` in `App`.

On submit (`App.guess()`):
- validates a song is selected
- compares `selectedSong === todaysSolution` (object reference equality)
- writes guess row
- increments try counter
- sets `didGuess = true` if correct

On skip (`App.skip()`):
- writes skipped row
- increments try counter

## Persistence (Local Storage)
`App` stores game history in `localStorage.stats` as an array.  
Current day entry shape:
- `solution`
- `currentTry`
- `didGuess`
- `guesses`

Also stores `localStorage.firstRun` to decide if onboarding popup opens.

## Result + Share
- `src/components/Result/index.tsx`
  - shows success/fail message
  - displays solution text
  - embeds visible YouTube player
  - calculates hours until next midnight
- `src/helpers/scoreToEmoji.ts`
  - converts guesses to emoji string (`🟩`, `🟥`, `⬜`, `⬛️`)
  - includes day number based on same start date
  - copied to clipboard from result screen

## Data Model
- `Song`: `{ artist, name, youtubeId }`
- `GuessType`: `{ song | undefined, skipped: boolean, isCorrect: boolean | undefined }`
- Songs are in `src/constants/songs.ts` (local static array).

## Components Map
- `Header`: title and info button
- `InfoPopUp`: how-to-play modal
- `Guess`: each guess row state
- `Player`: clip playback controls/progress
- `Search`: search/autocomplete list
- `Result`: final state and share action
- `YouTube`: visible embed wrapper for result screen

## Quick Code Review Notes
1. `Player` creates `setInterval` without cleanup (`clearInterval`), which can leak timers.
2. `App` mutates `stats` local variable and uses effects with fragile dependencies, making persistence logic easy to break.
3. `closeInfoPopUp` uses `localStorage.getItem("firstRun")` in dependency array; this is not a stable React dependency.
4. `searchSong` filter callback returns `song` instead of a boolean (works, but is non-idiomatic and easier to misread).
5. Equality check in guessing relies on object identity (`selectedSong === todaysSolution`), which works only because selection comes from the same in-memory array objects.
