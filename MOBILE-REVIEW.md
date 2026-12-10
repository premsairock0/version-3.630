# v3.63 — mobile responsive update

Based on the supplied v3.63-hall ZIP. Only two application source files changed:
- frontend/src/mobile.css: new phone/tablet breakpoints, conditional on viewport width (and touch landscape).
- frontend/src/main.jsx: imports the stylesheet and includes a phone-only player/price/countdown summary in the bidding dock. The summary uses existing server state and is hidden on desktop.

No auction engine, room/socket, data, dependency, desktop stylesheet, graphics, or Vercel configuration changes. Main desktop layout remains the same for conventional PC widths of 850px and above. Narrow browser windows intentionally adapt; touch phones in landscape can use the responsive mode up to 1100px.

## Local checks
1. Extract the ZIP, open the folder containing package.json, run npm ci then npm run dev.
2. Visit http://localhost:5173. In Chrome DevTools, use the device toolbar (Ctrl+Shift+M while DevTools is open).
3. Suggested widths: 320, 360, 390, 430, 768, 1024, 1366, 1920. Check landscape as well.
4. The offline visual arena is available at http://localhost:5173/?preview=arena. Switch 4/10 tables, place an opponent bid, test sold/unsold, open custom bid and Upcoming.
5. Test real Create/Join, lobby, team readiness, bid dock, custom bid, set break, My Squad, XI and history in a four-user local room. For real phones on the same Wi-Fi, visit http://PC-LAN-IP:5173 with firewall access if needed.
6. The existing Vercel project output directory remains frontend/dist. To update the current repo, copy/replace just the two frontend source files listed above, commit and push. A static Vercel deployment alone still does not host the Socket.IO backend.

## Automated checks
Production build passes; all 35 original tests pass, including server-state tests and 8 Socket.IO clients across two rooms. CSS compiles without parse warnings; every new CSS rule is restricted to media queries. No available runnable browser binary in the test environment, so real mobile-device visual/scroll validation remains necessary.
