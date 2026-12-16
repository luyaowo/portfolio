import exoraUiCover from '../assets/apps/covers/exora-ui.webp';
import qiejiCover from '../assets/apps/covers/qieji.webp';
import guitarFolioCover from '../assets/apps/covers/guitar-score-folder.webp';
import pmWorkbenchCover from '../assets/apps/covers/pm-workbench.webp';

const qiejiWebsite = 'https://luyaowo.github.io/qieji-site/';
const pmWorkbenchWebsite = 'https://luyaowo.github.io/pm-proto-agent/';
const exoraUiWebsite = 'https://luyaowo.github.io/exora-ui/';

export const guitarApp = {
  title: '吉他谱夹', href: '/work/guitar-score-folder', cover: guitarFolioCover,
  role: 'iPad 网页应用',
  summary: '一款吉他谱管理工具，支持重复段落展开，方便连续看谱和弹奏。',
  schema: { '@type': 'WebApplication', applicationCategory: '吉他谱管理工具' },
};

export const apps = [
  {
    title: 'Exora UI', href: exoraUiWebsite, cover: exoraUiCover,
    role: '开源设计系统 · React 组件库',
    schema: { '@type': 'SoftwareSourceCode', runtimePlatform: 'React', genre: '移动端 UI 组件库' },
    summary: '一套移动端 UI 组件库，包含基础组件、图标及太空主题缺省页插画。',
  },
  {
    title: '且记', href: qiejiWebsite, cover: qiejiCover,
    schema: { '@type': 'SoftwareApplication', operatingSystem: 'macOS', applicationCategory: '桌面便签' },
    role: 'macOS 桌面应用',
    summary: '一款 Mac 桌面便签工具，用来随手记录一些事情。',
  },
  guitarApp,
  {
    title: 'PM 工作台', href: pmWorkbenchWebsite, cover: pmWorkbenchCover,
    schema: { '@type': 'SoftwareApplication', operatingSystem: 'macOS', applicationCategory: '产品原型与需求文档工具' },
    role: 'macOS 桌面应用',
    summary: '将交互原型与需求文档整合在一起，支持同步编辑与统一交付。',
  },
];

// 只映射产品卡片的公开信息，列表和介绍页共用同一产品标识。
export function productEntity(app: typeof apps[number], site: URL) {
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
