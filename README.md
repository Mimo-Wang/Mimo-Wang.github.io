# Mimo

数理笔记、杂文与旧诗。

这是一个用 Astro 搭建的静态个人博客，主题为自写，无客户端 JavaScript。站点发布在
[GitHub Pages](https://mimo-wang.github.io/)。

## 技术栈

- Astro 7（静态输出）
- 内容集合 + Zod schema
- unified + remark-math + rehype-katex（构建时渲染公式）
- `@astrojs/rss`、`@astrojs/sitemap`
- 原生 CSS，系统字体，跟随系统深色模式

## 本地开发

需要 Node.js 22.23 以上和 pnpm。

```bash
pnpm install
pnpm dev
```

构建与预览：

```bash
pnpm run typecheck
pnpm run validate
pnpm run build
pnpm preview
```

`pnpm run validate` 会检查 frontmatter、日期、标签，并用与站点相同的 Markdown/KaTeX
插件渲染全部内容。`pnpm run test` 进一步执行构建和内部链接检查。

> 如果当前环境没有 Astro 7 所需的原生打包器（例如 iOS 上的 Node），完整构建会由
> GitHub Actions 完成；内容与公式校验仍可在本地运行。

## 目录

```text
src/
├── content/          # 三类内容：notes / essays / poems
├── components/       # 页头、页脚、列表、标签
├── layouts/          # BaseLayout / EntryLayout
├── lib/              # schema、Markdown 插件、内容查询、日期格式
├── pages/            # 路由
├── styles/global.css # 主题与排版
└── site.config.mjs   # 站点标题、导航、栏目文案、社交链接
```

## 写内容

### 数理笔记

文件放在 `src/content/notes/`，支持行内 `$...$` 与块级 `$$...$$`：

```yaml
---
title: 从欧拉公式说起
description: 一句话摘要，会出现在列表与 SEO 里。
date: 2026-11-18
updated: 2026-11-20
subject: math # math | physics | other
tags: [复分析, 欧拉公式]
---
```

定理、证明等内容可以用引用块：

```markdown
> **定理** 对任意实数 $\theta$，有 $e^{i\theta}=\cos\theta+i\sin\theta$。
```

### 杂文

文件放在 `src/content/essays/`：

```yaml
---
title: 写在开始
description: 一句话摘要。
date: 2026-12-01
tags: [随笔]
---
```

### 旧诗

文件放在 `src/content/poems/`。诗题下的正文按原稿换行，**空行分节**；页面会保留单换行：

```yaml
---
title: 鹿柴
description: 王维《辋川集》之一。
date: 2026-09-12
author: 王维
form: shi # shi | ci | other
tags: [唐诗, 五绝]
note: 可选的诗后小注。
---

空山不见人
但闻人语响

返景入深林
复照青苔上
```

### 草稿

任何类型加 `draft: true` 后，只会在开发环境出现，不会进入生产构建、RSS 或 sitemap。

## 改主题

颜色、字体、版心、列表与详情页样式集中在 `src/styles/global.css` 顶部的 CSS 变量与
对应规则里。站点标题、简介、导航和栏目文案在 `src/site.config.mjs`。

整体方向是：纸色底、衬线正文、细横线、少装饰、没有客户端 JS。深色模式通过
`prefers-color-scheme` 自动切换，不提供额外按钮。

## 发布

`.github/workflows/deploy.yml` 在 PR 和 `main` 上运行：

1. `pnpm install`
2. `pnpm run typecheck`
3. `pnpm run validate`
4. `pnpm run build`
5. `node scripts/check-links.mjs`
6. 仅 `main`：上传 Pages artifact 并用 `actions/deploy-pages` 部署

首次发布需要在仓库 **Settings → Pages → Build and deployment** 中，把 **Source** 设为
**GitHub Actions**。之后推送到 `main` 会自动构建并发布。

> 当前仓库未提交 `pnpm-lock.yaml`，CI 使用 `pnpm install` 按 `package.json` 中锁定的
> 顶层版本安装。若你希望完全固定传递依赖，可在本地运行一次 `pnpm install` 后把生成的
> `pnpm-lock.yaml` 一并提交，并把工作流改回 `--frozen-lockfile`。

## 示例内容

仓库里的 5 篇内容用于展示三种版式：两篇数学笔记、一篇杂文、两首公版旧诗。直接替换
`src/content/` 下的文件即可；它们不是必须保留的内容。
