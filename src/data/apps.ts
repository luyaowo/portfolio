import type { ImageMetadata } from 'astro';
import exoraUiCover from '../assets/apps/covers/exora-ui.webp';
import qiejiCover from '../assets/apps/covers/qieji.webp';
import guitarFolioCover from '../assets/apps/covers/guitar-score-folder.webp';
import pmWorkbenchCover from '../assets/apps/covers/pm-workbench.webp';

const qiejiWebsite = 'https://luyaowo.github.io/qieji-site/';
const pmWorkbenchWebsite = 'https://luyaowo.github.io/pm-proto-agent/';
const exoraUiWebsite = 'https://luyaowo.github.io/exora-ui/';

interface App {
  id: string;
  title: string;
  href: string;
  cover: ImageMetadata;
  role: string;
  summary: string;
  schema: Record<string, string>;
  article?: { href: string; label: string };
  source?: string;
}

export const guitarApp: App = {
  id: 'guitar-score-folder',
  title: '吉他谱夹', href: '/work/guitar-score-folder', cover: guitarFolioCover,
  role: 'iPad 网页应用',
  summary: '把需要来回翻页的吉他谱展开成连续谱，弹奏时只管向前翻。',
  schema: { '@type': 'WebApplication', applicationCategory: '吉他谱管理工具' },
};

export const apps: App[] = [
  {
    id: 'exora-ui',
    title: 'Exora UI', href: exoraUiWebsite, cover: exoraUiCover,
    role: '开源设计系统 · React 组件库',
    schema: { '@type': 'SoftwareSourceCode', runtimePlatform: 'React', genre: '移动端 UI 组件库' },
    summary: '一套面向移动端的开源设计系统，包含 React 组件、图标与太空主题插画。',
  },
  {
    id: 'qieji',
    title: '且记', href: qiejiWebsite, cover: qiejiCover,
    schema: { '@type': 'SoftwareApplication', operatingSystem: 'macOS', applicationCategory: '桌面便签' },
    role: 'macOS 桌面应用',
    summary: '一张藏在 Mac 屏幕边缘的清单，记下今天、最近和长远想做的事。',
    article: { href: '/writing/formatted', label: '开发复盘' },
    source: 'https://github.com/luyaowo/qieji',
  },
  guitarApp,
  {
    id: 'pm-workbench',
    title: 'PM 工作台', href: pmWorkbenchWebsite, cover: pmWorkbenchCover,
    schema: { '@type': 'SoftwareApplication', operatingSystem: 'macOS', applicationCategory: '产品原型与需求文档工具' },
    role: 'macOS 桌面应用',
    summary: '在同一个工作空间里设计交互原型、编写需求文档，让两者同步更新。',
    article: { href: '/writing/personal-ai-workflow#66-真实工程案例让两个-ai-接续开发同一个产品', label: '开发交接案例' },
  },
];

// 只映射产品卡片的公开信息，列表和介绍页共用同一产品标识。
export function productEntity(app: App, site: URL) {
  const url = new URL(app.href.startsWith('/') ? app.href + '/' : app.href, site).href;
  return {
    ...app.schema,
    '@id': url + '#software',
    name: app.title,
    url,
    description: app.summary,
    creator: { '@id': new URL('/#author', site).href },
  };
}
