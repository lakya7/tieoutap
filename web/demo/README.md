# Record the TieOut AP walkthrough

This fixture-only, captioned walkthrough records the signed-out reconciliation and
holds workflows without contacting an ERP, sending a draft, or using paid APIs.
It does not change the website's existing short landing-page clip.

From the repository root, with the web dependencies installed, start Vite in a
separate terminal. The placeholder auth settings enable the guest UI without a
real Supabase project:

```sh
cd web
VITE_SUPABASE_URL=http://127.0.0.1:5174 VITE_SUPABASE_ANON_KEY=local-demo-only \
  npm run dev -- --host 127.0.0.1 --port 5174 --strictPort
```

From the repository root, with Google Chrome and FFmpeg (with libx264) on your
PATH, run:

```sh
output="$HOME/tieoutap-demo"
mkdir -p "$output"
npm install --prefix "$output" playwright@1.65.2
npm exec --prefix "$output" -- playwright install ffmpeg
node web/demo/record-demo.mjs "$output"
```

For a nonstandard Chrome installation, set `DEMO_CHROME_PATH` to its executable's
absolute path.

The script runs in real time for about two and a half minutes. The output
directory contains the MP4, timestamped chapter titles in `chapters.json`, four
PNG stills, and the verified sample audit pack. Keep generated artifacts out of
the repository; share only after the owner approves.
