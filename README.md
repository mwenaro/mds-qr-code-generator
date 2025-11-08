# mds-qr-code-generator

A small Next.js app to generate QR codes for links and downloads. This project provides a client UI to enter a title and URL and optionally upload a logo. The server-side API generates a PNG QR code, centers an optional logo, and returns the image for download/display.

This README covers: features, local setup, API documentation, logo feature implementation details, troubleshooting, and contribution notes.

---

## Features

- Generate PNG QR codes for any URL.
- Optional logo upload to embed a brand mark in the center of the QR code.
- High error-correction when a logo is present to keep codes scannable.
- Automatic resizing and processing of logos (keeps logo visible but small enough for scanning).
- UI built with Next.js (app router) and a React client page at `src/app/qr-generator/page.tsx`.
- Server API endpoint at `src/app/api/qr-generate/route.ts` that produces the final PNG.

---

## Repo layout (relevant files)

- `src/app/qr-generator/page.tsx` — Client page: form UI, logo upload, calls the API and shows preview
- `src/app/api/qr-generate/route.ts` — Server route: generates QR + overlays logo when provided
- `package.json` — Project scripts and dependencies

---

## Quickstart (development)

Requirements
- Node.js (>=18 recommended)
- npm

Install dependencies:

```bash
npm install
```

Run the dev server:

```bash
npm run dev
```

Open http://localhost:3000 and navigate to the QR generator page (`/qr-generator`).

Notes: the project uses packages that perform native builds on some platforms (notably `canvas` and `sharp`). On Windows you may need the C++ build toolchain and Python available. If `npm install` fails with `canvas` or `sharp`, see Troubleshooting below.

---

## How to use the app (UI)

1. Enter a Title (used for the downloaded filename).
2. Enter a URL (must start with `http://` or `https://`).
3. (Optional) Click `Choose File` and select a logo image (PNG/JPG/etc). Max file size is 5MB.
4. Click `Generate QR Code`.

The app will POST the form to the server, return a PNG, trigger a download, and show a preview in the UI.

---

## API: `/api/qr-generate` (server-side)

This endpoint accepts `multipart/form-data` POST requests and returns a PNG image.

Request fields (form data):

- `text` (string) — The value to encode in the QR (the URL).
- `logo` (file, optional) — Image file to overlay in the center of the QR.
- `size` (string, optional) — QR canvas size in pixels (default: `300`).
- `logoSize` (string, optional) — Size (px) of logo overlay (default: `60`).

Response:
- Success: `200 OK` with `Content-Type: image/png` body — the generated PNG image.
- Error: JSON with `{ error: "message" }` and proper HTTP status code.

Example curl request (uploads `logo.png`):

```bash
curl -X POST \
  -F "text=https://example.com/myfile.pdf" \
  -F "size=300" \
  -F "logoSize=60" \
  -F "logo=@/path/to/logo.png" \
  http://localhost:3000/api/qr-generate --output qr-with-logo.png
```

Example without logo:

```bash
curl -X POST -F "text=https://example.com" http://localhost:3000/api/qr-generate --output qr.png
```

---

## Logo feature — implementation details

- When a `logo` is provided, the API sets a higher error correction level (`H`) for the QR code generation. This allows the QR to remain scannable even though central modules are occluded by the logo.
- The server-side code processes the uploaded logo with `sharp` to normalize format and resize it to `logoSize` (default 60). A small white background circle is drawn behind the logo to improve contrast against the QR pattern.
- Recommended logo sizing: keep logos around 15–25% of the QR’s width. Very large logos may make the QR unscannable even with high correction.
- If logo processing fails for any reason, the endpoint falls back to returning the QR without the logo and logs a warning.

---

## Dependencies added/used

Relevant dependencies (as of this branch):

- `next` — framework
- `react`, `react-dom` — UI
- `qrcode.react` — client-side QR preview component (used in the hidden canvas preview)
- `qrcode` — server-side QR generator
- `canvas` — Node Canvas to draw QR code server-side
- `sharp` — process/resize uploaded logos
- `sweetalert2` — UI alerts

Dev & types (examples): `@types/qrcode` (for TypeScript types).

---

## Troubleshooting

1. canvas and sharp install troubles (Windows):
   - `canvas` can require native build tools. On Windows you may need to install the Visual Studio Build Tools and Python.
   - If you see errors like `Failed to install canvas`, follow the canvas install docs: https://www.npmjs.com/package/canvas
   - Installing `windows-build-tools` historically helped. Alternatively use WSL where build tool setup is often easier.

2. QR not scannable with logo:
   - Reduce `logoSize` (lower than 20% of `size` recommended).
   - Ensure error correction uses `H` (this is automatic when a logo is provided in this implementation).
   - Try increasing QR `size` (e.g., 400) so the logo occupies less relative area.

3. Large file uploads:
   - The app validates client-side (max 5MB). The server currently expects the incoming request to be reasonably sized; if you expect large uploads, configure Next/edge runtime accordingly.

---

## Testing the feature quickly

1. Start the dev server:

```bash
npm run dev
```

2. Open the app and generate a QR using the UI. Pick a small square logo image (70x70px or similar). The code will auto-download and show a preview.

3. Use the curl examples above to verify the API returns a PNG.

---

## Security & Privacy

- Uploaded logos are processed in memory and not persisted anywhere by default. If you add storage, ensure you secure the assets and sanitize file types.
- Keep in mind content in the `text` field (URL) will be encoded into the QR and downloaded by users.

---

## Contributing

- Feel free to open PRs to improve the styling, add more QR styling options (colors, shapes, rounded modules), or add tests.
- Suggestions for features:
  - Allow color/gradient QR generation
  - Support SVG output for vector QR codes
  - Allow eye/marker customizations

---

## License

This repository does not include a license file. Add a `LICENSE` if you plan to make this public and want to specify reuse terms.

---

If you'd like, I can also:
- Add an SVG output option to the API.
- Add a toggle for different logo background shapes (rounded rect / circle / none).
- Add unit tests for the API endpoint.
