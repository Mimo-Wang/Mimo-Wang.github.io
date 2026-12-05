import { readFile, readdir } from 'node:fs/promises';
import { extname, join, relative, sep } from 'node:path';

import { parse } from 'parse5';

const root = process.cwd();
const dist = join(root, 'dist');
const origin = 'https://site.test';

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(path)));
    } else if (entry.isFile()) {
      files.push(path);
    }
  }

  return files.sort();
}

function urlForFile(relativeFile) {
  const path = relativeFile.split(sep).join('/');

  if (path === 'index.html') {
    return '/';
  }

  if (path.endsWith('/index.html')) {
    return `/${path.slice(0, -'index.html'.length)}`;
  }

  return `/${path}`;
}

function attrs(node) {
  const result = {};
  for (const attr of node.attrs ?? []) {
    result[attr.name] = attr.value;
  }
  return result;
}

function textContent(node) {
  if (!node) {
    return '';
  }
  if (node.nodeName === '#text') {
    return node.value ?? '';
  }
  return (node.childNodes ?? []).map(textContent).join('');
}

function collect(node, page) {
  if (!node) {
    return;
  }

  const attributes = attrs(node);

  if (attributes.id) {
    page.ids.add(attributes.id);
  }

  if (node.tagName === 'title') {
    page.title = textContent(node).trim();
  }

  if (node.tagName === 'meta' && attributes.name === 'description') {
    page.description = attributes.content ?? '';
  }

  if (['a', 'area', 'link'].includes(node.tagName) && attributes.href) {
    page.refs.push(attributes.href);
  }

  if (
    ['img', 'script', 'iframe', 'source', 'video', 'audio', 'track'].includes(node.tagName) &&
    attributes.src
  ) {
    page.refs.push(attributes.src);
  }

  for (const child of node.childNodes ?? []) {
    collect(child, page);
  }
}

let allFiles;
try {
  allFiles = await walk(dist);
} catch {
  console.error('链接检查失败：找不到 dist 目录，请先运行 pnpm run build。');
  process.exit(1);
}

const fileSet = new Set(allFiles.map((file) => `/${relative(dist, file).split(sep).join('/')}`));
const pages = new Map();

for (const file of allFiles) {
  if (!file.endsWith('.html')) {
    continue;
  }

  const relativeFile = relative(dist, file);
  const url = urlForFile(relativeFile);
  const page = {
    url,
    file,
    ids: new Set(),
    refs: [],
    title: '',
    description: '',
  };

  collect(parse(await readFile(file, 'utf8')), page);
  pages.set(url, page);
}

function exists(pathname) {
  if (fileSet.has(pathname)) {
    return true;
  }

  if (pathname.endsWith('/')) {
    return fileSet.has(`${pathname}index.html`);
  }

  if (extname(pathname)) {
    return false;
  }

  return fileSet.has(`${pathname}/index.html`) || fileSet.has(`${pathname}.html`);
}

function pageForPath(pathname) {
  if (pathname.endsWith('/')) {
    return pages.get(pathname);
  }

  if (pathname.endsWith('/index.html')) {
    return pages.get(pathname.slice(0, -'index.html'.length));
  }

  if (pathname.endsWith('.html')) {
    return pages.get(pathname);
  }

  return pages.get(`${pathname}/`) ?? pages.get(pathname);
}

const errors = [];
let internalRefs = 0;

for (const page of pages.values()) {
  if (!page.title) {
    errors.push(`${page.url}: 缺少 <title>`);
  }

  if (!page.description) {
    errors.push(`${page.url}: 缺少 meta description`);
  }

  for (const ref of page.refs) {
    if (!ref || ref.startsWith('#')) {
      if (ref.startsWith('#') && ref.length > 1) {
        const anchor = decodeURIComponent(ref.slice(1));
        if (!page.ids.has(anchor)) {
          errors.push(`${page.url}: 页内锚点不存在 ${ref}`);
        }
      }
      continue;
    }

    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(ref)) {
      continue;
    }

    internalRefs += 1;

    let target;
    try {
      target = new URL(ref, new URL(page.url, origin));
    } catch {
      errors.push(`${page.url}: 无法解析链接 ${ref}`);
      continue;
    }

    const pathname = decodeURIComponent(target.pathname);
    const anchor = target.hash ? decodeURIComponent(target.hash.slice(1)) : '';

    if (!exists(pathname)) {
      errors.push(`${page.url}: 链接目标不存在 ${ref}`);
      continue;
    }

    if (anchor) {
      const targetPage = pageForPath(pathname);
      if (targetPage && !targetPage.ids.has(anchor)) {
        errors.push(`${page.url}: 锚点不存在 ${ref}`);
      }
    }
  }
}

if (errors.length > 0) {
  console.error(`链接检查失败，共 ${errors.length} 个问题：`);
  for (const error of errors) {
    console.error(`- ${error}`);
  }
  process.exit(1);
}

console.log(`链接检查通过：${pages.size} 个页面，${internalRefs} 个内部引用。`);
