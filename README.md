# Map Query Finder 🗺️🔎

**Find any business, anywhere on the map.** Type a brand and a city, and Map
Query Finder pulls back rich, real-world place cards — opening hours, phone
numbers, websites, photos, categories and more. Prefer to just _ask_? There's a
built-in AI assistant that can look places up for you in plain English.

It's a fast, single-page React app that talks to the [Outscraper](https://outscraper.com)
Google-Maps places API for search and to [Together AI](https://together.ai) for
the chat assistant. Light and dark themes included, and it's happy running
standalone _or_ embedded in an `<iframe>` (it speaks a tidy `postMessage`
protocol to its host).

![Map Query Finder — landing page](docs/media/landing-light.png)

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
- **Light / dark / system theme** — with a one-click toggle, remembered between
  visits.
- **Fully responsive** — designed mobile-first, comfortable from phone to desktop.
- **Embeddable** — drop it in an iframe and receive `MODAL_OPEN`,
  `PLACE_SELECTED` and `MODAL_CLOSE` messages on the parent window.
- **Admin / debug tooling** — raw API testers at `/admin`, `/admin/wrapper` and
  `/admin/together` for poking at responses directly.

|  Dark mode  |  Recent searches  |
| :---------: | :---------------: |
| ![Dark mode](docs/media/landing-dark.png) | ![Recent searches](docs/media/recents.png) |

---

## 🧰 Tech stack

- **[Vite](https://vitejs.dev)** + **React 18** + **TypeScript**
- **[Tailwind CSS](https://tailwindcss.com)** + **[shadcn/ui](https://ui.shadcn.com)** (Radix primitives)
- **[TanStack Query](https://tanstack.com/query)** for data fetching
- **[React Router](https://reactrouter.com)** for pages
- **[next-themes](https://github.com/pacocoursey/next-themes)** for theming
- **[lucide-react](https://lucide.dev)** icons, **[sonner](https://sonner.emilkowal.ski)** toasts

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
```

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

## 🌐 Live demo

Live demo — deploying soon.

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
│   ├── ThemeToggle.tsx    # light/dark switch
│   └── ui/                # shadcn/ui primitives
├── services/              # Outscraper + Together API clients
├── utils/                 # response mapping & place helpers
└── config.ts              # env-driven API configuration
```

---

## 📜 License

Personal project by **Waleed Ajmal**. Use it, learn from it, make it yours.
