# Deon Levon Dmello

[![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/deon-dmello/)
[![Email](https://img.shields.io/badge/Email-D14836?style=for-the-badge&logo=gmail&logoColor=white)](mailto:deondmello@gmail.com)
[![Portfolio](https://img.shields.io/badge/Portfolio-000000?style=for-the-badge&logo=About.me&logoColor=white)](https://deondmello.me/)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/lekenzi)

## About Me

**AI Engineer I at Bayer** (Bengaluru). I build AI agents, RAG workflows and backend systems that turn slow enterprise processes into fast, production-ready ones, cutting approval processes from days to minutes.

Before Bayer, I was an AI Engineer at Tardid Technologies, working on LiDAR–camera calibration, real-time action recognition and edge LLM inference. Before that, I was an SRE / Platform Engineer intern at Practo.

## Stack

| Area | Tools |
| --- | --- |
| **Languages** | Python, C/C++, Go, SQL, Bash |
| **GenAI & agents** | Pydantic AI, CrewAI, MCP, Azure OpenAI, Hugging Face, Ollama |
| **RAG & retrieval** | FAISS, Qdrant |
| **LLM serving** | llama.cpp, SGLang, edge-GPU inference |
| **AI / ML** | PyTorch, scikit-learn, OpenCV, CLIP / X-CLIP, vision-language models |
| **Backend** | FastAPI, Flask, REST APIs, PostgreSQL, Redis, Celery |
| **Cloud & ops** | AWS (ECS Fargate, EC2, CloudWatch), Docker, CI/CD, Linux |

![](https://komarev.com/ghpvc/?username=lekenzi)

<details>
<summary><b>About this repo: the deondmello.me site</b></summary>

This repo also holds the source of [deondmello.me](https://deondmello.me/), built with [Astro](https://astro.build) and deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`. Pull requests run `.github/workflows/ci.yml` (build + internal link check).

### Run locally

Needs Node 26 (see `.nvmrc`).

```sh
npm ci
npm run dev          # http://localhost:4321, live reload
npm run build        # type-check + build to dist/
npm run preview      # serve dist/
npm run check-links  # check internal links in dist/
```

### Layout

- `src/pages/`: `index.astro`, `projects.astro`, `blog.astro`, and `posts/[slug].astro` for blog posts. Built as `/projects.html`, `/blog.html`, `/posts/<slug>.html`.
- `src/layouts/Base.astro`: page shell, meta tags, fonts, header, footer, clock and fade-in script.
- `src/components/`: `Header.astro` (the one header and tab bar on every page), `Section`, `Job`, `ProjectCard`, `CaseStudy`, `Diagram`, `Footer`, and `diagrams/` (one SVG per project).
- `src/data/`: `experience.ts`, `projects.ts`, `skills.ts`, `education.ts`. Pages render from these.
- `src/styles/global.css`: all styling.
- `public/`: copied as-is: `CNAME`, favicon, OG image, résumé PDF, `cats.js` (home page only).

### Add a project

1. Add an entry to `src/data/projects.ts` (title, slug, kicker, lede, meta, problem, built, learned, next, links, summary, tags). Its position in `projects` sets the order on /projects.html; add its slug to `featuredOrder` to show it as a card on the home page.
2. Add its diagram as `src/components/diagrams/<Name>.astro` (an inline `<svg class="d">`) and register it in the `diagrams` map in `src/components/CaseStudy.astro`.

### Add a blog post

Create `src/content/blog/<slug>.md`:

```md
---
title: Why I run LLM agents in background jobs
date: 2026-12-20
summary: One sentence shown in the post list and under the title.
draft: true
---

Write the post here. Use `##` for section headings and fenced code blocks for code.
```

It is served at `/posts/<slug>.html`. While `draft: true`, it is left out of the build and the list, but you can preview it with `npm run dev`. Set `draft: false` to publish. The list on /blog.html shows the newest first and falls back to the "on the way" box when there are no published posts.

</details>
