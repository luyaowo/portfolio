import { collection, config, fields } from '@keystatic/core';

const writingImages = {
  directory: 'src/content/writing',
  transformFilename: (filename: string) => filename.toLowerCase().replace(/\s+/g, '-'),
};

const studyImages = {
  directory: 'src/content/study',
  transformFilename: (filename: string) => filename.toLowerCase().replace(/\s+/g, '-'),
};

const workImages = {
  directory: 'src/content/work',
  transformFilename: (filename: string) => filename.toLowerCase().replace(/\s+/g, '-'),
};

const noteImages = {
  directory: 'src/content/notes',
  publicPath: '.',
  transformFilename: (filename: string) => filename.toLowerCase().replace(/\s+/g, '-'),
};

export default config({
  storage: {
    kind: 'local',
  },
  ui: {
    brand: {
      name: '路遥知玛丽',
    },
    navigation: {
      网站内容: ['work', 'writing', 'study'],
      私人原稿: ['notes'],
    },
  },
  collections: {
    notes: collection({
      label: 'Notes',
      path: 'src/content/notes/*',
      slugField: 'title',
      format: {
        contentField: 'content',
      },
      schema: {
        title: fields.slug({
          name: {
            label: '标题',
            defaultValue: 'Untitled note',
          },
        }),
        date: fields.date({
          label: '日期',
          validation: { isRequired: true },
        }),
        content: fields.markdoc({
          label: '正文',
          extension: 'md',
          options: {
            image: noteImages,
          },
        }),
      },
      columns: ['date', 'title'],
    }),
    writing: collection({
      label: 'Writing · 文章',
      path: 'src/content/writing/*/',
      slugField: 'title',
      format: {
        contentField: 'content',
      },
      schema: {
        title: fields.slug({
          name: {
            label: '标题',
            validation: { isRequired: true },
          },
        }),
        date: fields.date({
          label: '日期',
          validation: { isRequired: true },
        }),
        summary: fields.text({
          label: '摘要',
          multiline: true,
        }),
        cover: fields.image({
          label: '封面图',
          directory: writingImages.directory,
          description: '上传或选择图片。图片会保存到当前文章文件夹，例如 01.jpg。',
        }),
        tags: fields.array(
          fields.text({ label: '标签', validation: { isRequired: true } }),
          {
            label: '标签分类',
            description: '常用标签：AI 研究、造物实践、随笔',
            itemLabel: (props) => props.value,
          },
        ),
        content: fields.markdoc({
          label: '正文',
          extension: 'md',
          options: {
            image: writingImages,
          },
        }),
      },
      columns: ['date', 'title'],
    }),
    study: collection({
      label: 'Study · 设计研习',
      path: 'src/content/study/*/',
      slugField: 'title',
      format: { contentField: 'content' },
      schema: {
        title: fields.slug({
          name: { label: '标题', validation: { isRequired: true } },
        }),
        date: fields.date({ label: '日期', validation: { isRequired: true } }),
        summary: fields.text({ label: '摘要', multiline: true }),
        cover: fields.image({
          label: '封面图',
          directory: studyImages.directory,
          description: '上传或选择图片。图片会保存到当前文章文件夹，例如 01.jpg。',
        }),
        tags: fields.array(
          fields.text({ label: '标签', validation: { isRequired: true } }),
          {
            label: '标签分类',
            description: '常用标签：设计基础、界面组件、工具与实践',
            itemLabel: (props) => props.value,
          },
        ),
        order: fields.number({
          label: '手动排序',
          description: '数字越小越靠前。留空时按日期排序。',
        }),
        content: fields.markdoc({
          label: '正文',
          extension: 'md',
          options: { image: studyImages },
        }),
      },
      columns: ['date', 'title'],
    }),
    work: collection({
      label: 'Work',
      path: 'src/content/work/*/',
      slugField: 'title',
      format: {
        contentField: 'content',
      },
      schema: {
        title: fields.slug({
          name: {
            label: '标题',
            validation: { isRequired: true },
          },
        }),
        date: fields.date({
          label: '日期',
          validation: { isRequired: true },
        }),
        summary: fields.text({
          label: '摘要',
          multiline: true,
          validation: { isRequired: true },
        }),
        cover: fields.image({
          label: '封面图',
          directory: workImages.directory,
          description: '上传或选择图片。图片会保存到当前项目文件夹，例如 01.jpg。',
          validation: { isRequired: true },
        }),
        metaLeft: fields.text({
          label: '左侧元信息',
          validation: { isRequired: true },
        }),
        metaRight: fields.text({
          label: '右侧元信息',
          validation: { isRequired: true },
        }),
        slug: fields.text({
          label: '自定义链接 Slug',
          description: '可选。留空默认使用文件夹名；已有外链的旧项目请勿随意改动。',
        }),
        type: fields.text({
          label: '项目类型',
          description: '可选，常用值：AI / APP / 中后台 / 运营',
        }),
        categories: fields.multiselect({
          label: '展示分类',
          description: '可选。留空时自动按「项目类型」映射；可多选覆盖默认分类。',
          options: [
            { label: 'AI 应用', value: 'ai' },
            { label: '中后台', value: 'backend' },
            { label: 'App', value: 'app' },
            { label: '运营活动', value: 'campaign' },
          ],
        }),
        period: fields.text({
          label: '项目周期',
          description: '可选，例如 2025.05-2025.10',
        }),
        status: fields.text({
          label: '项目状态',
          description: '可选，例如 已上线',
        }),
        draft: fields.checkbox({
          label: '草稿（临时隐藏）',
          description: '勾选后不在列表与详情页公开生成。',
          defaultValue: false,
        }),
        content: fields.markdoc({
          label: '正文',
          extension: 'md',
          options: {
            image: workImages,
          },
        }),
      },
      columns: ['date', 'title'],
    }),
  },
});
