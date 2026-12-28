# Dragon Ball Xenoverse Skill Tracker

Browse the 606 skills of Dragon Ball Xenoverse 2: what they do, where to get them and which ones you are missing. Available in Latin American Spanish, European Spanish and English.

Free, unofficial fan project. Not affiliated with Bandai Namco, Toei Animation, Shueisha or Bird Studio. Game names and texts belong to their owners.

## Contact and content removal

To report a bug or ask a question, open an issue in this repository.

**Rights holders:** this is a free, non-commercial fan project. If you want any content removed, please open an issue in this repository and it will be taken down.

## License

The code and drawings are under the [MIT license](LICENSE). The game's names, descriptions and other texts (`public/data/skills.js`) are **not** covered: they belong to their owners.

## Run it locally

You need Node 22.13 or newer. There is nothing else to install.

    npm run dev

Open http://localhost:8787. Codes created here are lost when you stop the server.

## Project structure

| File or folder | What it is |
|---|---|
| `public/` | The site: HTML, styles, code and data |
| `public/js/i18n.js` | All button and message texts, in the three languages |
| `public/data/skills.js` | The skills |
| `public/js/emblems.js` | Which picture and color each skill gets |
| `public/img/emblems/` | The large emblems, for the skill page: entrance, loop and still picture |
| `public/img/emblems.webp` | The same emblems, small and in one picture, for the lists |
| `public/img/ball.webp` | The dragon ball that marks owned skills; `ball-burst.webp` plays once when marking |
| `public/img/logo.webp` | The bolt of the header; `favicon.png` is the same one for the browser tab |
| `public/img/share.jpg` | The card shown when the link is shared. If the address of the site changes, update `og:image` in `index.html` |
| `public/img/medallion.webp` | The golden frame of the skill page; the Ki ring is drawn on top with SVG |
| `public/img/radar.webp` | The radar device; `radar-wave.webp` is the wave that leaves its center and `radar-mini.webp` the search icon |
| `public/img/background/` | The three groups of rings of the background; they turn on computers; phones do not download them |
| `public/img/races/` | The race portraits |
| `src/worker.js` | The server that stores the progress of each code |
| `schema.sql` | The database table |
| `wrangler.jsonc` | The Cloudflare configuration |
| `dev/server.mjs` | The local test server |

### Changing an emblem

Each emblem is a drawing and a color, such as `beam-ki`. To change one, replace its three files in `public/img/emblems/` (400 x 400) and its cell in `public/img/emblems.webp` (144 x 144, eight per row, in the order of `SHEET` in `public/js/emblems.js`). If the entrance lasts longer or shorter, update `ENTRANCE` in that file.

The emblems were generated on a home computer with FLUX.2 klein 4B, Illustrious XL and LoRAs by _GAi, animated with Wan 2.2, and then retouched and colored. They are not taken from the game.

## Deploy your own copy

It uses two free services: GitHub hosts the code, and Cloudflare serves the site and stores the progress.

### 1. Create the database
1. Create an account at https://dash.cloudflare.com/sign-up.
2. Go to **D1 SQL database** → **Create Database**, name it `xenoverse-progress` and select **Create**.
3. In the **Console** tab, paste this and select **Execute**:

       CREATE TABLE IF NOT EXISTS progress (code_hash TEXT PRIMARY KEY, data TEXT NOT NULL, version INTEGER NOT NULL, updated TEXT NOT NULL);

### 2. Set up the code
1. Fork this repository and clone your fork.
2. In `wrangler.jsonc`, set `database_id` to the ID of your database. It is not a secret: it cannot be used without access to your Cloudflare account.
3. In the footer of `public/index.html`, point the GitHub link to your repository.
4. Commit and push to `main`.

### 3. Connect Cloudflare to GitHub
1. In Cloudflare, go to **Workers & Pages** → **Create application** → **GitHub**, and grant access to this repository only.
2. Select the repository. The name must be `xenoverse-skill-tracker`, the same as `name` in `wrangler.jsonc`.
3. Leave the build command empty and use `npx wrangler deploy` as the deploy command.
4. Select **Save and Deploy**. When it finishes you get the address, which ends in `workers.dev`.

From then on, every push to `main` updates the site. Saved progress is not affected.
