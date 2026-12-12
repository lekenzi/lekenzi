# Site admin (local notes, not committed)

There is no admin on the live site. The editor (Keystatic) only runs on this machine.

## Open the editor

```sh
cd ~/Documents/Github/lekenzi
git checkout main        # or the branch you're working on
git pull
npm ci                   # first time / after dependency changes
npm run dev
```

- Editor: http://127.0.0.1:4321/keystatic
- Site preview: http://127.0.0.1:4321

Stop the dev server: `npx astro dev stop`

## Write a blog post

1. Keystatic → **Blog posts** → **Add**.
2. Fill in title, date, summary, tags and the body. Cover image is optional.
3. New posts start as drafts. Untick **Draft** to publish.
4. **Create** / **Save**. This writes `src/content/blog/<slug>.md`.

Preview a draft (dev only): http://127.0.0.1:4321/posts/<slug>.html

## Add or edit a project

1. Keystatic → **Projects** → **Add**, or click an existing one.
2. Set the **slug** (lowercase-with-hyphens). It becomes the URL: /projects/<slug>.html
3. **Order** = position on /projects.html. **Featured** = shown on the home page.
4. Pick a **Diagram** only if one exists in `src/components/diagrams/`.
5. Save. This writes `src/content/projects/<slug>.yaml`.

## Publish

```sh
npm run process          # optional; the commit hook runs it anyway
git add -A
git commit -m "New post: ..."
git push                 # on main → live in about a minute
```

The pre-commit hook processes images (WebP, ≤1600px), reading time and OG images,
and blocks the commit if content is invalid.

If you push to a branch instead: open a PR, let CI pass, merge → it deploys.

## Useful

- `npm run process`: validate and process all content, and check external links
- `npm run process:check`: check only, changes nothing (same as CI)
- `npm run build && npm run preview`: see exactly what will be deployed
- Deploys: https://github.com/lekenzi/lekenzi/actions
