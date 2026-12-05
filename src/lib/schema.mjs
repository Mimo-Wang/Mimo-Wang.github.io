import { z } from 'zod';

/**
 * 三类内容共用的 frontmatter 基座。
 * 这里不依赖 `astro:content`，因此普通 Node 校验脚本也能直接复用。
 */
const baseSchema = z.object({
  title: z.string().trim().min(1, '标题不能为空'),
  description: z.string().trim().min(1, '摘要不能为空').max(240, '摘要请控制在 240 字以内').optional(),
  date: z.coerce.date(),
  updated: z.coerce.date().optional(),
  tags: z.array(z.string().trim().min(1)).default([]),
  draft: z.boolean().default(false),
});

const withRequiredDescription = baseSchema.extend({
  description: z.string().trim().min(1, '摘要不能为空').max(240, '摘要请控制在 240 字以内'),
});

export const noteSchema = withRequiredDescription.extend({
  subject: z.enum(['math', 'physics', 'other']).default('math'),
});

export const essaySchema = withRequiredDescription;

export const poemSchema = baseSchema.extend({
  author: z.string().trim().min(1).optional(),
  form: z.enum(['shi', 'ci', 'other']).default('shi'),
  note: z.string().trim().min(1).optional(),
});
