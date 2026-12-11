import type { Loader } from 'astro/loaders';
import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

/**
 * Loads src/content/projects/*.yaml. Like the glob loader, but it also renders the optional
 * Markdown `body` field, so pages can use render(entry) for it.
 */
export function projectsLoader(dir = 'src/content/projects'): Loader {
  return {
    name: 'projects-loader',
    async load({ store, parseData, renderMarkdown, generateDigest, config, watcher, logger }) {
      const root = fileURLToPath(config.root);
      const abs = join(root, dir);
      const sync = async () => {
        store.clear();
        for (const file of (await readdir(abs)).filter(f => f.endsWith('.yaml')).sort()) {
          const filePath = relative(root, join(abs, file));
          const raw = await readFile(join(abs, file), 'utf8');
          const id = file.replace(/\.yaml$/, '');
          const data = await parseData({ id, data: parse(raw) ?? {}, filePath });
          const body = typeof data.body === 'string' ? data.body : undefined;
          store.set({
            id, data, filePath, body,
            digest: generateDigest(raw),
            rendered: body ? await renderMarkdown(body) : undefined,
          });
        }
      };
      await sync();
      watcher?.add(abs);
      watcher?.on('all', async (_event, path) => {
        if (path.startsWith(abs) && path.endsWith('.yaml')) { logger.info('Reloading projects'); await sync(); }
      });
    },
  };
}
