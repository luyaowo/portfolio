import { defineCollection, z } from 'astro:content';

const writing = defineCollection({
  type: 'content',
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      date: z.date(),
      summary: z.string().optional(),
      cover: image().optional(),
      tags: z.array(z.string()).optional(),
      views: z.number().optional(),
    }),
});

const work = defineCollection({
  type: 'content',
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      date: z.date(),
      summary: z.string(),
      cover: image().or(z.string()),
      metaLeft: z.string(),
      metaRight: z.string(),
      /** 项目类型：AI / APP / 中后台 / 运营 */
      type: z.string().optional(),
      // 多分类或与原始项目类型不同的展示分类。
      categories: z.array(z.enum(['ai', 'backend', 'app', 'campaign'])).min(1).optional(),
      period: z.string().optional(),
      status: z.string().optional(),
      /** 临时隐藏：列表与详情页都不生成，去掉这行就恢复 */
      draft: z.boolean().optional(),
    }),
});

const notes = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string().optional(),
    date: z.date(),
  }),
});

const photography = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string().optional(),
  }),
});

const study = defineCollection({
  type: 'content',
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      date: z.date(),
      summary: z.string().optional(),
      cover: image().optional(),
      tags: z.array(z.string()).optional(),
      /** 手动排序序号,优先于 date */
      order: z.number().optional(),
    }),
});

export const collections = { writing, study, notes, work, photography };
