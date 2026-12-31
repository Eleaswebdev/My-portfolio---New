# Eleas Kanchon, portfolio

- `web/`: Next.js 16, React 19, TypeScript, three.js. All pages are prerendered.
- `api/`: Express 5, TypeScript. Contact form and health check.

The browser only talks to the Next.js server, which forwards `/api/*` to Express.

## Run it

Needs Node.js 22.18 or newer.

    npm install
    npm run dev        # http://localhost:3000, API on port 4100

Other commands: `npm test` (API), `npm run typecheck`, `npm run build`, `npm start` (production, after a build).

## Change the content

All text, projects, jobs and skills are in `web/lib/content.ts`. Project screenshots are in
`web/public/work/` (1440 x 900) and the CV is `web/public/Eleas-Kanchon-CV.pdf`.

## Contact messages

Every message is saved to `api/data/messages.jsonl` and emailed. By default the email goes through Web3Forms
(free) to the inbox registered for `web3formsKey` in `web/lib/content.ts`, and it is sent even if the API is down.
To send from your own mailbox instead, copy `api/.env.example` to `api/.env` and fill in the SMTP values.
A free Gmail app password works.

The form allows 5 messages per visitor every 15 minutes and has a hidden trap field for bots.

## Put it live

1. Copy `web/.env.example` to `web/.env.local` and set `NEXT_PUBLIC_SITE_URL` to the real address.
   Do this **before** building: both values in that file are fixed at build time.
2. `npm ci && npm run build`
3. Keep `npm start` running with a process manager such as systemd or PM2.
4. Point Nginx (with HTTPS) at port 3000 and pass on `X-Forwarded-For`, which the form limit relies on.
   Port 4100 listens on this machine only and should stay closed to the internet.
