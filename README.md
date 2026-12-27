# FORGE

A personal habit and discipline tracker (React + Vite, Capacitor for Android).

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
