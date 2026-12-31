# FORGE

A habit, training and discipline app. Everything you enter stays on your own phone.

### [⬇ Download for Android](https://github.com/Keth14/F0rge/releases/latest/download/forge.apk) · [▶ Run in the browser](https://keth14.github.io/F0rge/)

To install: open the download link on your phone, open `forge.apk`, and allow installs from your browser when asked. Copy a backup (Me tab) before installing a new version: if Android refuses to install over the old one, you must uninstall first, which erases the data on the phone. Photos are not part of the backup.

## Training, vault and your own look

- **Today's workout:** tap the right side of the Train tile. A 12-week home plan that moves you up or down based on how sessions go.
- **Photo check-in:** asked once each evening while the app is open. Photos never leave the phone unless you share one yourself.
- **Vault:** a year blade or tree, a money-goal ingot, coins for wins, and letters that open on a date.
- **Make it yours (Me tab):** name, motto, metal colour, window photo, card order, backup and restore.

## Garden and forge

The Today tab is a world that answers to what you do: a garden by day and a forge by night (switch with the sun/moon button). Flowers bloom or blades glow as habits are done, each tile grows with the total days you have kept it, water fills a glass, and the debrief is written in a book. Code is in `src/components/world/`.

## Today's plan

The Today tab lays your directives out on a timeline that adjusts when the day slips.

- **I overslept / Replan from now:** what is left is fitted between now and bedtime. Optional blocks shrink first, then core ones, and only then does anything move to tomorrow.
- **Drag** a block to move it; the rest flow around it.
- **Fixed events** (a class, a call) never move.
- A habit pushed on 3 days asks you to do 15 minutes or drop it from the plan. Changing wake or bed time and replanning brings dropped habits back.

Logic lives in `src/lib/planner.js`, the card in `src/components/DayPlan.jsx`.

## Run

```bash
npm install
npm run dev
```

---

# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
