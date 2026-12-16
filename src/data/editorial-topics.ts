export const editorialTopics = [
  {
    name: 'AI 智能体',
    pages: ['work/aftersales-agent', 'writing/agent', 'writing/enterprise-ai-architecture'],
  },
  {
    name: 'AI 工作流',
    pages: ['writing/personal-ai-workflow', 'writing/claude-code', 'writing/enterprise-ai-architecture'],
  },
  {
    name: '设计系统',
    pages: ['work/operations-dashboard', 'study/material-you-dynamic', 'study/figma-constraints-autolayout'],
  },
  {
    name: '表单与列表设计',
    pages: ['work/operations-dashboard', 'study/form', 'study/list'],
  },
];

export function getEditorialTopics(collection: string, slug: string) {
  return editorialTopics.filter(topic => topic.pages.includes(`${collection}/${slug}`));
}
