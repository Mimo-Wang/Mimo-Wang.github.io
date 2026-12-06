/**
 * 站点级配置。改标题、简介、导航或栏目文案，只需要动这个文件。
 */
export const sections = {
  notes: {
    label: '数理笔记',
    short: '笔记',
    path: 'notes',
    description: '关于数学、物理与计算的一些理解。',
  },
  essays: {
    label: '杂文',
    short: '杂文',
    path: 'essays',
    description: '没有固定题目的随笔与短论。',
  },
  poems: {
    label: '旧诗',
    short: '诗',
    path: 'poems',
    description: '旧体诗与词，按写作或整理时间排列。',
  },
};

export const site = {
  title: 'Mimo',
  author: 'Mimo Wang',
  description: '数理笔记、杂文与旧诗。',
  intro: '在纸页边缘，记下一些想法。',
  url: 'https://mimo-wang.github.io',
  language: 'zh-CN',
  github: 'https://github.com/Mimo-Wang',
  sections,
  subjectLabels: {
    math: '数学',
    physics: '物理',
    other: '其他',
  },
  formLabels: {
    shi: '诗',
    ci: '词',
    other: '其他',
  },
  nav: [
    { label: '笔记', href: '/notes/' },
    { label: '杂文', href: '/essays/' },
    { label: '诗', href: '/poems/' },
    { label: '归档', href: '/archive/' },
    { label: '关于', href: '/about/' },
  ],
};
