# Notes for Claude

`README.md` explains what each file does and how the site is deployed. This file covers what it does not: how the owner wants to work and the design decisions already made.

## Working with the owner

- Answer in Spanish, briefly and in plain words.
- Ask before every commit, push or publish. Pushing to `main` publishes the site, and one approval does not cover the next change.
- Ask before downloading, installing or running any new tool, saying what it is and where it comes from.
- Show changes locally first: `npm run dev`, then http://localhost:8787.
- Never put personal data in the repository. It is public.

## Performance comes first

The site must run smoothly on computers and phones.

- Lists stay still. Only these move: the emblem of the open skill, the background rings (computers only), the radar wave (every 7 seconds) and the burst when a skill is marked.
- Phones and tablets have no rings, only the blue background. They were too heavy on a real phone.
- Animations stop when they are out of sight and respect reduced motion. The rings and the radar wave also stop while another window is in use.
- An animation must never end frozen in an odd position, pause halfway or change speed abruptly.

## Design

- Improve the current design instead of inventing another one.
- Art is hand-drawn cel style: dark outlines, flat tones, hard edges. It must not look AI-generated.
- Emblems show no characters or legs, only the fist. The five race portraits are final.
- Never use images from the series or the game.
- These stay as code because they must be exact or sharp: Ki bars and rings, progress ring, radar dots, lines and areas, flags, arrows and buttons.
- Leave room between buttons and frames. If the radar needs space, narrow the skill panel, not the radar.

## Easy to miss

- `emblems.js`: a loop starts on the drawing after the last one of its entrance. If both are the same, there is a visible pause.
- Finished WebP animations only replay from a new address, so they are shown through `URL.createObjectURL`.
- The Content-Security-Policy in `public/_headers` blocks inline styles and scripts in the HTML, and any other origin.
- `og:image` in `index.html` contains the full address of the site. Update it if the address changes.
- Marks are saved per address in the browser. Changing the address empties them until the code is loaded again.
- Texts exist in Latin American Spanish, European Spanish and English. In `i18n.js`, `SPAIN` inherits from `LATAM` and only lists what differs.

## Checking a change

Test at computer, tablet and phone sizes (for example 1920, 1440, 820, 390 and 360 px wide): nothing cut off, no sideways scrolling, no console errors and no stutter with the CPU slowed down.
