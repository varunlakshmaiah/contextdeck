# Usability check: wrong presses and lost moments

A 15-minute script to compare two builds of ContextDeck on a Stream Deck +. Run it with 3–5 people, each on both builds, half of them starting with the new one.

## Setup

- Chrome with YouTube, GitHub and a blank tab open; a terminal running Claude Code; Notes.
- Default layouts, `autoSetup: "key"`, research off.
- The person has used the deck for at least 5 minutes before the first task.

## What to count

| Measure | How |
|---|---|
| Wrong press | A key pressed that wasn't the one the person meant (ask them to say "oops"; the log shows every press) |
| Lost moment | The person stops for more than 3 s, or asks where they are |
| Task time | Start when you read the task, stop when it's done |

## Tasks

1. On YouTube, skip back 10 seconds twice, then open two new tabs.
2. Switch to GitHub, open a new tab, then come back to YouTube's video page.
3. Find the YouTube key that turns on captions, without the mouse.
4. Go to the third page, then back to the first.
5. In the terminal, approve Claude Code's next prompt from the deck.
6. Switch to Notes and back to the terminal quickly three times, then press Interrupt.
7. Pin the YouTube layout, switch to Notes, unpin.
8. Return to the app you were in before Notes, from the deck.

## Pass mark

Wrong presses and lost moments both drop by half against the earlier build. Tune `settleMs`, `freezeMs` and `inputGuardMs` if tasks 1, 2 and 6 still produce wrong presses.
