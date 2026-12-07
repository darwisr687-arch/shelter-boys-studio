# Shelter Boys Studio MCP

MCP server starter for Claude. It provides character reference, visual style guidance, script drafting prompts, and storyboard drafting prompts. It does **not** generate finished images or videos by itself.

## Included tools
- `daftar_karakter`
- `profil_karakter`
- `panduan_visual`
- `buat_naskah`
- `buat_storyboard`

## Run locally
Requires Node.js 20+.

```bash
npm install
npm start
```

Health check: `http://localhost:3000/health`  
MCP endpoint: `http://localhost:3000/mcp`

## Deploy
Deploy this folder as a Node web service on a host that supports HTTPS and persistent HTTP requests. Set the start command to `npm start`. The host will provide a public HTTPS URL; append `/mcp` for the MCP endpoint.

Do not publish secrets in source code. This starter currently has no API keys and does not call an image/video generation service.

## Connect to Claude
In Claude, open Settings and look for Connectors / Add custom connector. Add the public MCP URL ending in `/mcp`. Exact menu labels and availability can vary by Claude account and rollout. If the mobile browser does not expose connector setup, configure it in Claude web settings first, then return to the mobile app/browser.

## Important character continuity notes
Some profiles are based on details supplied so far. Ajil's personality and visual design are intentionally left open rather than invented. Confirm any uncertain football positions before treating them as canon.
