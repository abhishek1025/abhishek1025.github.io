# Abhishek Shrestha · Full-stack developer

[Portfolio](https://abhishek1025.github.io/) · [LinkedIn](https://www.linkedin.com/in/mrabhishekshrestha) · [GitHub](https://github.com/abhishek1025)

I build web applications in Melbourne and study the Master of Information Technology at RMIT University. I expect to graduate in July 2027.

## Experience and projects

I worked as a software developer intern at Protozoa Host and led workshops as senior coordinator of the Islington Web Development Club. [Read about both roles](https://abhishek1025.github.io/#experience).

- [Camp Inspection](https://abhishek1025.github.io/#preview-camp) covers field evidence, maintenance, follow-up and approval. The case study explains how retries and transactional saves protect inspection records.
- [Draw Together](https://github.com/abhishek1025/Draw-Together) is a collaborative whiteboard with live cursors, editable diagrams and shared undo. The [recording](docs/assets/draw-together-demo.mp4) shows two guest sessions.
- [Developers Hub](https://github.com/abhishek1025/dev-hub) is a Q&A platform for Nepali developers with transactional voting and a ranked feed.
- [Dynamic Authorization](https://github.com/abhishek1025/dynamic-authorization-system) uses ASP.NET Core policies to check permissions for individual operations.

My [RMIT projects](https://abhishek1025.github.io/#education) cover graph algorithms, personalised rankings and image classification.

## Interactive features

[Engineering lab](https://abhishek1025.github.io/#lab) includes a dual-view drawing board with adjustable delay, an inspection retry simulation, a genre-based ranking example, a permission editor and Night Shift, a three-level power-routing puzzle. All five run locally in the browser. Their sample state resets on reload.

Choose a room in the architectural cutaway to open an experiment. Select `>_` in the Control Room and enter `help` for commands. It only accepts predefined portfolio commands. The colour preference is stored in the browser when local storage is available.

Read the case studies for [Camp Inspection](docs/camp.html), [Draw Together](docs/draw.html), [Developers Hub](docs/hub.html), [Dynamic Authorization](docs/auth.html), [MovieLens](docs/movies.html), [Graph-based outbreak simulator](docs/outbreak.html) and [Colon tissue image classification](docs/cells.html).

## Run locally

The site uses Astro, React and TypeScript. Use Node.js 24 and npm. A local Node 24 development dependency also lets npm scripts use a compatible runtime on machines with older default Node versions.

```sh
npm ci
npm run dev
```

Open the local URL printed by Astro. For a production preview, run `npm run build` followed by `npm run preview`. Serve the output over HTTP so the JavaScript modules and root-relative resources load correctly.

## Edit the site

- The home page lives in [src/pages/index.astro](src/pages/index.astro). Its sections live in [src/components](src/components).
- Edit [experience.json](src/data/experience.json) for roles and [Education.astro](src/components/Education.astro) for study details.
- [Project content](src/content/projects) uses typed JSON entries validated by [content.config.ts](src/content.config.ts). Add a file with a unique name and order to generate another case study. The filename sets its URL. The homepage index uses summaries in [Projects.astro](src/components/Projects.astro), interactions in [ProjectIndex.tsx](src/components/ProjectIndex.tsx) and drawings in [Blueprint.tsx](src/components/Blueprint.tsx). [CaseVisual.astro](src/components/CaseVisual.astro) supplies the case-study visuals.
- [Cutaway.tsx](src/components/lab/Cutaway.tsx) draws the rooms. [Lab.tsx](src/components/Lab.tsx) manages the five interactive demos. The case studies use static HTML and a small shared site script.
- Custom styles are in [src/styles](src/styles). Shared images, videos and the licensed Lucide bundle are in [public/assets](public/assets).
- The original [docs](docs) site is preserved as a pre-migration reference. It is independent of the Astro build. Edit the Astro source for future changes.

## Checks

Run `npm run check`, `npm run build`, then `npm test`. The Playwright suite uses local Chrome and a temporary Python 3 static server on port 4371. CI installs Chromium. Tests exercise both desktop and phone layouts, all case studies, room navigation, terminal, videos, theme and lab.

## GitHub Pages

[The workflow](.github/workflows/pages.yml) verifies pull requests and main-branch pushes. On main, it deploys only the generated `dist` artifact after tests pass. Select **GitHub Actions** as the Pages source in the repository settings before switching the live site. The workflow also supports manual runs on main. No secrets are required in the frontend. Existing case URLs such as `/draw.html` are preserved.

[Lucide licence](public/assets/lucide-LICENSE)
