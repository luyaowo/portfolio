import type { ImageMetadata } from 'astro';

import coverExoraUi from '../assets/apps/covers/exora-ui.webp';
import coverPmWorkbench from '../assets/apps/covers/pm-workbench.webp';
import coverGuitarFolio from '../assets/apps/covers/guitar-score-folder.webp';
import coverToken from '../content/writing/token/cover.webp';
import coverAgent from '../content/writing/agent/cover.webp';
import coverFormatted from '../content/writing/formatted/cover.webp';
import coverWeb from '../content/writing/web-2026.02.05/cover.webp';
import coverUncleYule from '../content/writing/uncle-yule-2026-04-24/cover.webp';
import coverMacbook from '../content/writing/macbook-review/cover.webp';

import diagramLlmInference from '../assets/visual/paper-llm-inference.jpg';

export interface ColorSwatch {
  name: string;
  hex: string;
}

export interface VisualPlate {
  id: string;
  image: ImageMetadata;
  title: string;
  tag: string;
  note?: string;
  alt?: string;
  linkHref?: string;
  linkLabel?: string;
}

export interface VisualSeries {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  period: string;
  description: string;
  columns: 1 | 2 | 3;
  surface: 'paper' | 'white';
  swatches?: ColorSwatch[];
  items: VisualPlate[];
}

export const visualSeries: VisualSeries[] = [
  {
    id: 'warm-paper-covers',
    code: '01',
    title: '暖纸双色封面系统',
    subtitle: 'Warm Paper & Spot-Ink Editorial System',
    period: '2026',
    description:
      '为 luyao.studio 建立的全站封面视觉规范：统一暖纸底与炭黑主墨，每幅画面仅允许一枚低饱和专色落在核心锚点。跨栏目通过四种版式区分节奏——项目标本框、科学原理图、民艺活版印章与双色版画静物。',
    columns: 3,
    surface: 'paper',
    swatches: [
      { name: '暖纸底', hex: '#F5F2EB' },
      { name: '炭黑墨', hex: '#1D1C1A' },
      { name: '深靛蓝', hex: '#17438A' },
      { name: '陶土红', hex: '#B84A32' },
      { name: '松烟绿', hex: '#285446' },
    ],
    items: [
      {
        id: 'exora-ui',
        image: coverExoraUi,
        title: 'Exora UI',
        tag: '标本框 · 深靛蓝',
        linkHref: '/work#exora-ui',
        linkLabel: '查看 Exora UI',
      },
      {
        id: 'pm-workbench',
        image: coverPmWorkbench,
        title: 'PM Workbench',
        tag: '标本框 · 陶土红',
        linkHref: '/work#pm-workbench',
        linkLabel: '查看 PM 工作台',
      },
      {
        id: 'guitar-score-folder',
        image: coverGuitarFolio,
        title: 'Guitar Folio',
        tag: '标本框 · 松烟绿',
        linkHref: '/work/guitar-score-folder',
        linkLabel: '查看吉他谱夹',
      },
      {
        id: 'token',
        image: coverToken,
        title: 'FIG. 01 · Token to Next Token',
        tag: '原理图 · 深靛蓝',
        linkHref: '/writing/token',
        linkLabel: '阅读关联文章',
      },
      {
        id: 'agent',
        image: coverAgent,
        title: 'FIG. 02 · Agent Loop',
        tag: '原理图 · 深靛蓝',
        linkHref: '/writing/agent',
        linkLabel: '阅读关联文章',
      },
      {
        id: 'qieji',
        image: coverFormatted,
        title: 'CRAFT · 01 且记',
        tag: '活版印章 · 陶土红',
        linkHref: '/writing/formatted',
        linkLabel: '阅读且记开发复盘',
      },
      {
        id: 'luyao-studio',
        image: coverWeb,
        title: 'CRAFT · 03 luyao.studio',
        tag: '活版印章 · 陶土红',
        linkHref: '/writing/web-20260205',
        linkLabel: '阅读关联文章',
      },
      {
        id: 'uncle-yule',
        image: coverUncleYule,
        title: 'ESSAY · 01 Crown & Button',
        tag: '双色版画 · 松烟绿',
        linkHref: '/writing/uncle-yule-2026-04-24',
        linkLabel: '阅读关联文章',
      },
      {
        id: 'macbook-review',
        image: coverMacbook,
        title: 'ESSAY · 03 Four Laptops',
        tag: '双色版画 · 松烟绿',
        linkHref: '/writing/macbook-review',
        linkLabel: '阅读关联文章',
      },
    ],
  },
  {
    id: 'academic-diagrams',
    code: '02',
    title: '论文风格技术图谱',
    subtitle: 'Academic Technical Architecture Diagrams',
    period: '2026',
    description:
      '面向复杂技术机制的论文级结构图实验。纯白底面与利落黑线建立骨架，用低饱和功能色块区分词元、网络层、概率解码与反馈回路，追求在一张图内把端到端原理讲透。',
    columns: 1,
    surface: 'white',
    swatches: [
      { name: '纸白底', hex: '#FFFFFF' },
      { name: '结构线', hex: '#1A1A1A' },
      { name: '浅珊瑚', hex: '#E89B7E' },
      { name: '晴空蓝', hex: '#89B4D8' },
      { name: '淡丁香', hex: '#B39DDB' },
      { name: '鼠尾草', hex: '#98C1A5' },
    ],
    items: [
      {
        id: 'llm-inference',
        image: diagramLlmInference,
        title: 'FIG. 01 · 大语言模型自回归推理全流程',
        tag: 'LLM Inference · 5 Stages',
        linkHref: '/writing/token',
        linkLabel: '阅读 Token 原理文章',
      },
    ],
  },
];
