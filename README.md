# Sadhana Sanctum — Hindu Naam Jap App (Phase 1)

Web-first Expo Router + TypeScript application designed for Hindu devotional Naam Jap, structured for progressive expansion into Phase 2 (Vachika Voice & Prana Breath) and Phase 3 (Likhita Jap).

## Quick Start

```bash
npm install
npx expo start --web
```

## Architecture Overview

- `app/+html.tsx`: Constrains desktop web viewports to a centered `430px` mobile sanctum frame while letting mobile browsers run full-screen.
- `src/themes/deities.config.ts`: Data-driven *Ishta Devata* presets (Shiv, Krishna, Ram, Hanuman, Devi, Lakshmi, Saraswati, Ganesha) and traditional mala materials (Rudraksha, Tulsi, Chandan, Rakta Chandan, Sphatik, Kamal Gatta).
- `src/core/store/sadhanaSlice.ts`: Mode-agnostic Redux Toolkit session & lifetime record engine with offline AsyncStorage/localStorage persistence and additive Google One-Tap cloud record merging.
- `src/core/utils/transliterate.ts`: Live phonetic English-to-Devanagari helper (`radhe` -> `राधे`) + sacred quick-chips.
- `src/modes/registry.ts`: Plug-and-play mode switcher ready for Phase 2 & Phase 3.
