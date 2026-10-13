# Project TODO

## Backend - Critical (Must Fix)
- [ ] Fix concurrent tournament progress race in `server/services/tournamentService.js` using MongoDB transactions.
- [ ] Implement rate limiting on `/api/auth/login` to prevent brute-force attacks.

## Backend - Quality (Should Fix)
- [ ] Add index to `matchId` in `BattleVote` model to prevent full collection scans.
- [ ] Remove sensitive error leakage in `server/controllers/authController.js` (return generic errors to client).
- [ ] Secure admin provisioning in `server/services/adminProvisioning.js` (provision only if user doesn't exist).

## Backend - Optimization (Nice to Have)
- [ ] Move `initializeDatabase` from middleware to the server startup sequence in `server/server.js`.

## Frontend - UI/UX (Neo-Brutalism)
- [ ] Implement global button styles in `theme.css`:
    - [ ] 3px black borders and hard offset shadows.
    - [ ] Press effect: `:active` translate offset and reduced shadow.
    - [ ] Minimum 44px tap targets.
- [ ] Add press affordance to interactive `.step-item` cards on Home Page.
