<div align="center">

# Map Query Finder 🗺️🔎

### Find any business, anywhere on the map — by name, by city, or just by asking.

Type a brand and a city and get back rich, real-world place cards — opening
hours, phone numbers, websites, photos and categories. Prefer to just _ask_?
A built-in AI assistant looks places up for you in plain English.

[![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)](https://vitejs.dev)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![TanStack Query](https://img.shields.io/badge/TanStack_Query-5-FF4154?logo=reactquery&logoColor=white)](https://tanstack.com/query)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**Live demo:** deploying soon

![Map Query Finder — light, dark, recents and AI chat](assets/demo.gif)

</div>

---

## 📑 Table of contents

- [Features](#-features)
- [Screenshots](#-screenshots)
- [Tech stack](#-tech-stack)
- [Getting started](#-getting-started)
- [How it works](#-how-it-works)
- [Embedding in another site](#-embedding-in-another-site)
- [Project structure](#-project-structure)
- [Admin / debug tooling](#-admin--debug-tooling)
- [License](#-license)

### 🎬 Demo

Search by brand and location, watch the loading state, and get back a stack of
rich place cards — all in a couple of seconds.

![Map Query Finder — search demo](assets/demo.gif)

|  Landing  |  Search results  |
| :-------: | :--------------: |
| ![Landing page](assets/landing.png) | ![Search results](assets/search-results.png) |

---

## ✨ Features

- **Brand + location search** — two fields, one click, five best-matching places.
- **Rich place cards** — name, address, phone, website, hours, live open/closed
  state, images and business details, all in an expandable card.
- **AI place-lookup chat** — a Mixtral-powered assistant (via Together AI) that
  can call the places API as a tool and answer conversationally.
- **Recent searches** — your last few queries are remembered locally and are one
  tap away.
- **Quick-start suggestion chips** — no idea where to begin? Try one of the
  presets.
- **Light / dark / system theme** — one-click toggle, remembered between visits.
- **Fully responsive** — designed mobile-first, comfortable from phone to desktop.
- **Embeddable** — drop it in an iframe and receive `MODAL_OPEN`,
  `PLACE_SELECTED` and `MODAL_CLOSE` messages on the parent window.
- **Admin / debug tooling** — raw API testers at `/admin`, `/admin/wrapper` and
  `/admin/together` for poking at responses directly.

---

## 📸 Screenshots

|  Landing (light)  |  Dark mode  |
| :---------------: | :---------: |
| ![Landing light](docs/media/landing-light.png) | ![Dark mode](docs/media/landing-dark.png) |

|  Recent searches  |  AI chat  |
| :---------------: | :-------: |
| ![Recent searches](docs/media/recents.png) | ![AI chat](docs/media/ai-chat.png) |

> The animated banner above (`assets/demo.gif`) is a placeholder stitched from
> these stills — swap it for a screen recording of a live search whenever you
> capture one.

---

## 🧰 Tech stack

- **[Vite](https://vitejs.dev)** + **React 18** + **TypeScript**
- **[Tailwind CSS](https://tailwindcss.com)** + **[shadcn/ui](https://ui.shadcn.com)** (Radix primitives)
- **[TanStack Query](https://tanstack.com/query)** for data fetching
- **[React Router](https://reactrouter.com)** for pages
- **[next-themes](https://github.com/pacocoursey/next-themes)** for theming
- **[lucide-react](https://lucide.dev)** icons, **[sonner](https://sonner.emilkowal.ski)** toasts
- **[Outscraper](https://outscraper.com)** Google-Maps places API + **[Together AI](https://together.ai)** (Mixtral) for chat

---

## 🚀 Getting started

Never run a JavaScript project before? No worries — here's the whole thing, top
to bottom.

### 1. Prerequisites

You need **Node.js 18+** and **npm**. Check whether you already have them:

```sh
node -v   # should print v18.x or newer
npm -v
```

If nothing prints, install Node from [nodejs.org](https://nodejs.org) (the
"LTS" build), or with [nvm](https://github.com/nvm-sh/nvm):

```sh
nvm install --lts
```

### 2. Clone & install

```sh
git clone https://github.com/waleedsworld/map-query-finder.git
cd map-query-finder
npm install
```

### 3. (Optional) add your own API key

The app ships with a shared demo key so it runs out of the box. For real usage,
grab your own [Outscraper](https://outscraper.com) key and drop it in a `.env`
file:

```sh
cp .env.example .env
# then edit .env and set VITE_OUTSCRAPER_API_KEY=your_key_here
```

The AI chat asks for a [Together AI](https://together.ai) key in the UI the
first time you use it — it's stored only in your browser's `localStorage`.

### 4. Run it

```sh
npm run dev
```

Open the URL it prints (usually **http://localhost:8080**) and start searching. 🎉

### 5. Build for production

```sh
npm run build     # outputs to dist/
npm run preview   # serve the production build locally
npm run lint      # static checks
```

---

## 🔧 How it works

A search flows straight from the UI to Outscraper and back — no backend of your
own to run. The AI assistant wraps that same places lookup as a callable tool,
so Mixtral can fetch real results mid-conversation.

```mermaid
flowchart LR
    U([You]) -->|brand + city| UI[React UI]
    UI -->|TanStack Query| PA[placesApi.ts]
    PA -->|HTTPS| OS[(Outscraper<br/>Places API)]
    OS -->|raw JSON| RM[responseMapper.ts]
    RM -->|typed Place| Cards[Place cards]

    U -->|plain English| Chat[AI chat]
    Chat --> TG[togetherApi.ts]
    TG -->|tool-calling| AI[(Together AI<br/>Mixtral)]
    AI -.->|calls places tool| PA
    TG -->|answer| Chat
```

- **`services/placesApi.ts`** talks to Outscraper and returns raw results.
- **`utils/responseMapper.ts`** normalises those into the typed `Place` shape
  the UI renders.
- **`services/togetherApi.ts`** drives the Mixtral chat and exposes the places
  lookup as a tool the model can call.
- **`config.ts`** centralises the env-driven API configuration.

---

## 🧩 Embedding in another site

Map Query Finder is iframe-friendly. Point an iframe at the deployed URL and
listen for messages on the parent window:

```js
window.addEventListener("message", (event) => {
  switch (event.data.type) {
    case "MODAL_OPEN":     /* user started a search */ break;
    case "PLACE_SELECTED": /* user picked a place → event.data.data */ break;
    case "MODAL_CLOSE":    /* results dialog closed */ break;
  }
});
```

---

## 📁 Project structure

```
src/
├── pages/
│   ├── Index.tsx          # landing + search experience
│   ├── Admin.tsx          # raw places-API tester
│   └── Admin/
│       ├── Wrapper.tsx    # response-mapper playground
│       └── Together.tsx   # AI chat assistant
├── components/
│   ├── PlaceCard.tsx      # a single result card
│   ├── PlaceDetails.tsx   # expanded details view
│   ├── BusinessHours.tsx  # hours + open/closed logic
│   ├── SearchForm.tsx     # brand + location inputs
│   ├── ThemeToggle.tsx    # light/dark switch
│   └── ui/                # shadcn/ui primitives
├── services/              # Outscraper + Together API clients
├── utils/                 # response mapping & place helpers
├── types/                 # Place + Together type definitions
└── config.ts              # env-driven API configuration
```

---

## 🛠 Admin / debug tooling

Three routes let you inspect the plumbing without leaving the app:

| Route              | What it does                                        |
| ------------------ | --------------------------------------------------- |
| `/admin`           | Fire raw requests at the Outscraper places API.     |
| `/admin/wrapper`   | See how raw responses map into the typed `Place`.   |
| `/admin/together`  | The AI chat assistant, standalone.                  |

---

## 📜 License

Released under the [MIT License](LICENSE) by **Waleed Ajmal**. Use it, learn
from it, make it yours.
