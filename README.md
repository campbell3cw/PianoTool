# Major Scale Explorer

An interactive reference for all twelve major keys. Pick a key from the circle of fifths or the row of buttons and the page shows that scale on a piano and a treble staff, the seven chords built from it, and a handful of common progressions. Everything is clickable, and the sound is synthesized in the browser — there are no audio files, accounts, or saved data.

This is the app that used to live at [piano.libertylinen.com](https://piano.libertylinen.com). The Lovable project that hosted it was deleted. This repository is now the source of truth and hosts the app as a static site. The older single-file version (August–September 2026) is still in the git history.

## Run it locally

```bash
npm install
npm test
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173).

`npm run build` typechecks and writes a static site to `dist/`. `npm run preview` serves that folder.

## What you can do

- Switch among all twelve major keys. F♯ and G♭ are one key, spelled with flats (G♭ major).
- Click the circle of fifths or a key chip. The circle shows how many sharps or flats each key has.
- See the scale on the piano. Gold is the tonic, teal is the rest of the scale, and the plain keys on either end are just reference.
- Click any piano key to hear it.
- Read the same eight notes (tonic up to tonic) on the treble staff, with accidentals spelled for that key.
- Play the scale.
- Open any of the seven diatonic triads — numeral, name, spelling, keyboard shape, and a stacked staff — and hear it.
- Play five common progressions as block chords, a simple full-band pattern (bass plus chord), or an arpeggio.

## There is no database

The deleted Lovable project did not store anything this app needs. The production bundle had no Supabase client, no API calls, and no user data. Key, scale, and chord are all computed in the browser when you tap a key. Nothing is written to a server, and nothing is kept in local storage. A database is not required to bring the site back.

## Deploy it

The build is a static folder (`dist/`). Any host that can serve files will do. **GitHub Pages** is the simplest option, because this repo is already on GitHub and the site is free to host there. Netlify and Vercel are equally good if you would rather click through their dashboards.

Asset URLs in the build are relative, so the same `dist/` works at a domain root and under a project subpath.

### GitHub Pages (recommended)

A workflow is included at `.github/workflows/pages.yml`. It publishes `dist/` on every push to `main`.

1. Merge this branch into `main`.
2. On GitHub, open **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. The next push to `main` deploys. The site appears at `https://campbell3cw.github.io/PianoTool/` until a custom domain is attached.

### Netlify

1. New site from Git → this repository.
2. Build command: `npm run build`
3. Publish directory: `dist`
4. Deploy.

### Vercel

1. New project from this repository.
2. Framework preset: Vite.
3. Build command: `npm run build`
4. Output directory: `dist`
5. Deploy.

Cloudflare Pages uses the same build command and `dist` output.

## Point piano.libertylinen.com at it

The hostname is a subdomain, so it is a `CNAME` record at whoever hosts DNS for `libertylinen.com` (the place where the other `libertylinen.com` records live). Add the record, then tell the host about the domain. HTTPS certificates are issued by the host once DNS is pointing at it; that usually takes a few minutes and occasionally a few hours.

### If you use GitHub Pages

1. DNS record:

   | Type  | Name    | Value                    |
   | ----- | ------- | ------------------------ |
   | CNAME | `piano` | `campbell3cw.github.io`  |

   Do not turn on a proxy (the orange cloud, if this is Cloudflare DNS) until the certificate is working. GitHub needs to see the record directly.

2. In the repo, **Settings → Pages → Custom domain**: enter `piano.libertylinen.com` and save.
3. When the DNS check succeeds, turn on **Enforce HTTPS**.

GitHub writes a `CNAME` file into the deployed site for you. You do not need to commit one.

### If you use Netlify

1. Site configuration → Domain management → Add domain → `piano.libertylinen.com`.
2. DNS record, using the target Netlify shows you:

   | Type  | Name    | Value                          |
   | ----- | ------- | ------------------------------ |
   | CNAME | `piano` | `<your-site-name>.netlify.app` |

### If you use Vercel

1. Project → Settings → Domains → add `piano.libertylinen.com`.
2. DNS record:

   | Type  | Name    | Value                  |
   | ----- | ------- | ---------------------- |
   | CNAME | `piano` | `cname.vercel-dns.com` |

After the record propagates, `https://piano.libertylinen.com` serves this app. The old Lovable deployment is gone, so nothing else has to be shut off.

## Project layout

```
index.html              page shell
src/theory.ts           keys, spelling, chords, progressions
src/audio.ts            in-browser synth
src/keyboard.ts         piano geometry
src/staff.ts            treble-staff geometry
src/circle.ts           circle-of-fifths geometry
src/App.tsx             the page
src/styles.css          colors and layout, matched to the live site
public/favicon.svg
.github/workflows/      test/build on pull requests, Pages deploy on main
```

`npm test` checks scale spellings, chord names, keyboard geometry, and staff positions against the November 2026 production page.
