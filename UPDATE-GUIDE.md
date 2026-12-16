# Christmas Wonderland — bilingual wish mailbox update

## 1. Apply the files

Back up/commit your current work. This update was made against the uploaded November project. The complete-source ZIP contains the original project plus the changes, without `.git`, `node_modules`, or `dist`. The patch ZIP contains only the changed/new files. Extract the patch directly into your existing project root (where `package.json` is), allowing replacement of the listed files. Keep your existing `.git` directory and any deployment workflow. No new npm packages are needed.

| File | Change |
| --- | --- |
| `index.html` | Language buttons, text/attribute translation markers, nickname field, status and privacy note, Korean fonts |
| `src/i18n/ko.js` | English-to-Korean wording for every gift, ornament, and interface message |
| `src/i18n/index.js` | Runtime translation, live switching, text/attribute binding and saved language preference |
| `src/main.js` | Initializes language before starting the scene |
| `src/ui/ui.js` | Translates loading labels, tooltips, hints, cards, toasts and sound ARIA labels |
| `src/utils/helpers.js` | Tracks split text for accessibility when switching languages |
| `src/interactions/giftReveals.js` | Translates animated letter paragraphs |
| `src/scenes/finale.js` | Splits the current translated heading when the finale starts |
| `src/scenes/globeExperience.js` | Translates dynamic village hints |
| `src/style.css` | Toggle, Korean fonts, responsive wish form |
| `src/interactions/wishForm.js` | Shared form handler, validation, save status, error recovery, submission guard |
| `src/interactions/wishes.js` | Saves centrally before running existing 3D animation; retains local star coordinates only |
| `src/fallback/fallback2d.js` | Translates fallback gifts and adds a working wish form |
| `src/services/wishConfig.js` | Your public Supabase URL and publishable key |
| `src/services/wishStore.js` | POSTs nickname, wish and interface language to Supabase |
| `supabase/setup.sql` | Database table, constraints, insert-only visitor permissions |

## 2. Set up the database

1. Open https://supabase.com/dashboard and create a project (enable the Data API, use the public schema).
2. Open SQL Editor > New query. Paste the entire `supabase/setup.sql` file and run once. It creates `public.christmas_wishes` with RLS enabled, anonymous insert only, server-generated UUID and timestamp. No visitor read/update/delete permissions.
3. Copy your Project URL and **publishable** key (`sb_publishable_...`) from Connect / Project Settings > API Keys. Set both exported constants in `src/services/wishConfig.js`. Never put secret or service_role keys in this repo.
4. Open Table Editor > christmas_wishes. Submitted rows will be visible to authorized project operators. A blank nickname is stored as NULL; display it as Anonymous/익명 if building a future wall. Nicknames are not verified identities. Wishes are stored in their original language, without machine translation.

## 3. Local test (PowerShell)

```powershell
npm ci
npm run dev
```

Open http://localhost:5173. Switch to Korean and back before and after entering. Open gift cards, test the village, lights, and finale. Enter a test nickname and wish, check it appears in Table Editor, verify the star animation only runs after a successful save. Test no nickname, language toggling while editing, refresh, a failed connection, and mobile. Test `http://localhost:5173/?fallback` separately.

Check that the visitor key cannot read the table: in PowerShell substitute your public URL/key and run `curl.exe -i "$url/rest/v1/christmas_wishes?select=*" -H "apikey: $key"`. Expect permission denied or otherwise no access to submitted rows; never return wish data. A POST with whitespace-only wish or out-of-range language must fail. Delete test rows through the dashboard.

## 4. Deploy

```powershell
npm run build
npm run preview
```

Check your existing deployment pipeline. Your source repository and website account name differ, so keep the actual Pages publishing mechanism rather than assuming pushing the source repo automatically updates the site. `vite.config.js` was left unchanged; the given site is root-hosted. If your existing workflow deploys on push, use:

```powershell
git status
git add index.html src supabase UPDATE-GUIDE.md
git commit -m "Add Korean localization and anonymous wish mailbox"
git push origin main
```

If publishing built files manually, publish the **contents** of `dist/` to the repository/branch actually serving the site. GitHub Pages settings determine the branch or workflow. Don't publish the raw Vite source as the built site. See https://vite.dev/guide/static-deploy and https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site.

## 5. Limitations / design decisions

- Wishes are owner-only for now. No public wish wall or automatic sharing. If you later make a wall, obtain explicit permission to publish and moderate entries.
- Nickname is optional, 24 UTF-16 code units max in the browser; wish is required, 80 units max (same wish limit as original). SQL independently enforces character limits. No account, email or IP field in the wish table. Infrastructure may retain technical logs; this is pseudonymous rather than guaranteed untraceable.
- No rate limit/CAPTCHA in this basic version; the public insert endpoint can be spammed. Add a server-side rate limit/Turnstile if opening this to broad traffic; a client button guard is not an anti-abuse measure. A lost network response can lead to a duplicate if a visitor retries.
- Existing stars are kept locally (maximum 40). Old locally stored wish texts are not uploaded and are stripped on the next 3D load. New submissions are not publicly synchronized across devices. The fallback adds a visual star for the current session.
- No automatic publishing or live database configuration was performed. JavaScript syntax checks, translation coverage for marked HTML/gifts/ornaments, simulated DOM text bindings, and mocked REST success/failure checks passed. Full Vite build was blocked by unavailable Linux npm dependencies and network DNS restrictions. Browser verification was blocked by the environment's administrator policy; actual 3D visual/animation QA and real Supabase integration need local testing. Switching language during a split-text animation may immediately reveal the newly translated text rather than replay that animation.
