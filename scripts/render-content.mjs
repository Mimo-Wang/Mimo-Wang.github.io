import { readFile, readdir } from 'node:fs/promises';
import { join, relative } from 'node:path';

import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeStringify from 'rehype-stringify';

import { markdownPlugins } from '../src/lib/markdown.mjs';

const root = process.cwd();
const contentRoots = [
  'src/content/notes',
  'src/content/essays',
  'src/content/poems',
];

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(path)));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      files.push(path);
    }
  }

  return files.sort();
}

function stripFrontmatter(source) {
  const normalized = source.replace(/^\uFEFF/, '');
  const match = normalized.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  return match ? normalized.slice(match[0].length) : normalized;
}

const processor = unified().use(remarkParse).use(remarkGfm);

for (const plugin of markdownPlugins.remark) {
  processor.use(plugin);
}

processor.use(remarkRehype);

for (const [plugin, options] of markdownPlugins.rehype) {
  processor.use(plugin, options);
}

processor.use(rehypeStringify);

const errors = [];
let total = 0;

for (const contentRoot of contentRoots) {
  const dir = join(root, contentRoot);
  let files = [];

  try {
    files = await walk(dir);
  } catch {
    continue;
  }

  for (const file of files) {
    total += 1;
    const relativeFile = relative(root, file);

    try {
      const source = stripFrontmatter(await readFile(file, 'utf8'));
      const html = String(await processor.process(source));

      if (!html.includes('<p>')) {
        errors.push(`${relativeFile}: 渲染后没有段落，正文可能为空`);
      }

      if (contentRoot === 'src/content/notes' && source.includes('$')) {
        if (!html.includes('class="katex"')) {
          errors.push(`${relativeFile}: 含数学定界符，但没有生成 KaTeX 输出`);
        }
        if (html.includes('class="language-math')) {
          errors.push(`${relativeFile}: 数学仍被当作代码块，检查 rehype-katex 插件顺序`);
        }
      }
    } catch (error) {
      errors.push(`${relativeFile}: Markdown/KaTeX 渲染失败：${error.message}`);
    }
  }
}

if (errors.length > 0) {
  console.error(`Markdown 渲染校验失败，共 ${errors.length} 个问题：`);
  for (const error of errors) {
    console.error(`- ${error}`);
  }
  process.exit(1);
}

console.log(`Markdown 渲染校验通过：${total} 篇内容均可由 remark/rehype + KaTeX 渲染。`);
