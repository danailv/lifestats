# Life in Numbers

Enter your birth date and see your life in heartbeats, trips around the Sun, weeks and milestones. Everything runs in the browser: there is no server, and your details are saved only on your own device.

Built with React, TypeScript, Vite and Tailwind CSS.

## Develop

Needs Node 22.18 or newer.

```sh
npm install
npm run dev      # local server with live reload
npm run check    # lint, tests, type check and production build
```

- `src/calculations/engine.ts`: all the numbers, with the averages they use
- `src/calculations/events.ts`: the world events in the timeline
- `src/components/story/`: the full-screen story; its slides are in `slides.ts`
- `src/components/`: one folder per section of the page
- `tests/`: tests for the calculations, story slides and count-up text

## Deploy

The build is a folder of static files, and it works at a domain root or in a subfolder.

**Static hosting** (Netlify, Vercel, Cloudflare Pages, GitHub Pages): build command `npm run build`, output folder `dist`. No environment variables are needed.

**Docker**: serves the site on port 8080 with nginx.

```sh
docker build -t lifestats .
docker run -d --restart unless-stopped -p 8080:8080 lifestats
```

Use HTTPS in production. Browsers block the copy and share buttons on plain HTTP, except on localhost.
