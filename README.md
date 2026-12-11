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

This repo also holds the source of [deondmello.me](https://deondmello.me/): an [Astro](https://astro.build) site with a local-only editor ([Keystatic](https://keystatic.com)) and a local processing step. GitHub Actions builds and deploys it on every push to `main`.

### Run locally

Needs Node 26 (see `.nvmrc`).

```sh
npm ci               # also installs the pre-commit hook
npm run dev          # http://127.0.0.1:4321
npm run build        # type-check + build to dist/
npm run preview      # serve dist/
```

### Write a post or add a project

1. `npm run dev`, then open **http://127.0.0.1:4321/keystatic**.
2. Use **Blog posts** or **Projects** to create or edit an entry. Keystatic saves straight into `src/content/` (images go under `src/assets/`). It only exists in dev and is never deployed.
3. Run `npm run process` (details below). The pre-commit hook also runs it for you.
4. Commit and push (or open a PR and merge it). CI checks it, and the deploy workflow publishes `main`.

You can also edit the files by hand: posts are `src/content/blog/<slug>.md`, projects are `src/content/projects/<slug>.yaml`.

### `npm run process`

Run it after changing content. It is safe to run any number of times, because it only rewrites files whose content actually changes.

1. **Validate** every post and project against the schemas, with `file:field` errors.
2. **Images**: covers and gallery images become WebP, at most 1600px wide, with metadata stripped. The references are updated.
3. **Reading time**: `readingTime` in each post's frontmatter (words / 200, rounded up).
4. **Links**: internal links must resolve. External links that return 4xx/5xx are reported but don't fail the run.
5. **OG images**: 1200×630 share images in `public/og/` (`ogImage` is set for you).
6. **enrich()**: an empty placeholder for a future local-LLM step. Off by default.

Flags: `--check` changes nothing and fails if content is invalid or unprocessed (CI uses this as `npm run process:check`). `--skip-external` skips fetching external links.

**Pre-commit hook:** when you commit changes under `src/content/` or `src/assets/`, the hook runs `npm run process -- --skip-external` and stages whatever it generates. If validation fails, the commit is blocked.

### Publish a draft

New posts start as drafts (`draft: true`). Drafts are left out of the build, the blog list, the RSS feed and the sitemap. You can still preview one in `npm run dev` at `/posts/<slug>.html`. To publish, untick **Draft** in Keystatic (or set `draft: false`), then commit and push.

### Project structure

```
src/
  pages/            index, projects (list), projects/[slug], blog, posts/[slug], rss.xml
  layouts/Base.astro  page shell: meta/OG tags, fonts, header, footer, site script
  components/       Header (one header + tab bar for every page), Footer, Section, Job,
                    ProjectCard (home), ProjectTile (list), Diagram, diagrams/ (one SVG per project)
  content/          blog/*.md, projects/*.yaml, schemas.ts (Zod; shared with Keystatic + process)
  data/             experience.ts, skills.ts, education.ts (home page)
  styles/           global.css (the original stylesheet), projects.css
  scripts/site.ts   IST clock, footer year, fade-in
public/             CNAME, résumé PDF, favicon, og-image.png, og/ (generated), cats.js (home only)
scripts/            process-content.ts, check-links.mjs
keystatic.config.ts editor fields (mirror src/content/schemas.ts)
.github/workflows/  ci.yml (PRs), deploy.yml (main → GitHub Pages)
```

To add a diagram for a new project: add `src/components/diagrams/<Name>.astro`, then add the name to `src/content/diagram-names.ts` and `src/components/diagrams/index.ts`.

URLs end in `.html` (`/projects.html`, `/projects/<slug>.html`, `/blog.html`, `/posts/<slug>.html`). Old links like `/projects.html#syncem` redirect to the matching project page.

</details>
