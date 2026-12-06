import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

function findKatexError(node) {
  if (!node || typeof node !== 'object') {
    return null;
  }

  if (node.type === 'element') {
    const className = node.properties?.className;
    const classes = Array.isArray(className) ? className : [className].filter(Boolean);
    if (classes.includes('katex-error')) {
      const text = (node.children ?? [])
        .map((child) => (child.type === 'text' ? child.value : ''))
        .join('')
        .trim();
      return text || '未知公式';
    }
  }

  for (const child of node.children ?? []) {
    const found = findKatexError(child);
    if (found) {
      return found;
    }
  }

  return null;
}

/**
 * rehype-katex 在公式出错时不会抛出，而是生成一个 .katex-error 并写入 vfile message。
 * 这里把它升级为构建错误，避免坏公式悄悄上线。
 */
export function rehypeFailOnMathError() {
  return (tree) => {
    const error = findKatexError(tree);
    if (error) {
      throw new Error(`KaTeX 渲染失败：${error}`);
    }
  };
}

/**
 * 站点与校验脚本共用的一组 Markdown 插件。
 * 注册顺序很重要：remark 插件在 remarkRehype 之前，rehype 插件在其之后。
 */
export const markdownPlugins = {
  remark: [remarkMath],
  rehype: [
    [
      rehypeKatex,
      {
        strict: false,
      },
    ],
    [rehypeFailOnMathError],
  ],
};
