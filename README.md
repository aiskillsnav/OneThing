# Smash-O-Meter (positive rebuild)

A lightweight static app that helps someone:
1. Copy an interview prompt into Copilot Code Cloud.
2. Receive a machine-readable launch code.
3. Decode that code into a structured AI handoff.
4. Turn their one task into a unique payload and launch it in a mini space animation.
5. Download a shareable one-thing card (PNG) and prompt text.

## Launch code format

Expected code pattern:

`LC1|<base64url-json>`

JSON schema:

```json
{
  "task": "string",
  "context": "string",
  "inputs": ["string"],
  "outputFormat": "string",
  "constraints": ["string"],
  "doneWhen": "string",
  "collabTask": "string",
  "humanTask": "string"
}
```

## Run locally

Because this is static HTML/CSS/JS, any static server works:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

## Deploy on GitHub Pages

1. Push to `main`.
2. In repo settings, enable Pages from:
   - Branch: `main`
   - Folder: `/ (root)`
