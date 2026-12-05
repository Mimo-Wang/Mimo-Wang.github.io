import { readFile, readdir } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';

import { parse } from 'yaml';

import { essaySchema, noteSchema, poemSchema } from '../src/lib/schema.mjs';

const root = process.cwd();

const collections = [
  { name: 'notes', dir: 'src/content/notes', schema: noteSchema },
  { name: 'essays', dir: 'src/content/essays', schema: essaySchema },
  { name: 'poems', dir: 'src/content/poems', schema: poemSchema },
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

function splitFrontmatter(source, file) {
  const normalized = source.replace(/^\uFEFF/, '');
  const match = normalized.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);

  if (!match) {
    throw new Error(`${file}: 缺少 frontmatter（文件需要以 --- 开头并以 --- 结束）`);
  }

  let data;
  try {
    data = parse(match[1]) ?? {};
  } catch (error) {
    throw new Error(`${file}: frontmatter YAML 解析失败：${error.message}`);
  }

  return { data, body: normalized.slice(match[0].length) };
}

function formatIssues(error) {
  return error.issues
    .map((issue) => `${issue.path.length ? issue.path.join('.') : '(root)'}: ${issue.message}`)
    .join('；');
}

const errors = [];
let total = 0;

for (const collection of collections) {
  const dir = join(root, collection.dir);
  let files = [];

  try {
    files = await walk(dir);
  } catch {
    errors.push(`${collection.dir}: 内容目录不存在`);
    continue;
  }

  const ids = new Set();

  for (const file of files) {
    total += 1;
    const relativeFile = relative(root, file);
    const id = relative(dir, file).replace(/\.md$/, '').split(sep).join('/');

    if (!id.trim()) {
      errors.push(`${relativeFile}: 无法从文件名生成 id`);
      continue;
    }

    if (ids.has(id)) {
      errors.push(`${relativeFile}: 重复的内容 id “${id}”`);
    }
    ids.add(id);

    let parsed;
    try {
      parsed = splitFrontmatter(await readFile(file, 'utf8'), relativeFile);
    } catch (error) {
      errors.push(error.message);
      continue;
    }

    if (!parsed.body.trim()) {
      errors.push(`${relativeFile}: 正文为空`);
    }

    const result = collection.schema.safeParse(parsed.data);
    if (!result.success) {
      errors.push(`${relativeFile}: ${formatIssues(result.error)}`);
      continue;
    }

    const data = result.data;

    if (data.updated && data.updated.valueOf() < data.date.valueOf()) {
      errors.push(`${relativeFile}: updated 不能早于 date`);
    }

    const tagSet = new Set();
    for (const tag of data.tags) {
      if (!tag.trim()) {
        errors.push(`${relativeFile}: tags 里有空标签`);
      }
      if (tagSet.has(tag)) {
        errors.push(`${relativeFile}: 标签“${tag}”重复`);
      }
      tagSet.add(tag);
    }

    if (collection.name === 'poems' && data.description && data.description.length > 120) {
      errors.push(`${relativeFile}: 诗的摘要请控制在 120 字以内`);
    }
  }
}

if (errors.length > 0) {
  console.error(`内容校验失败，共 ${errors.length} 个问题：`);
  for (const error of errors) {
    console.error(`- ${error}`);
  }
  process.exit(1);
}

console.log(`内容校验通过：${total} 篇内容，frontmatter、日期与标签均有效。`);
