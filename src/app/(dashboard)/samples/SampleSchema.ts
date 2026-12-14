import { z } from 'zod';

// status 的取值由本 schema 唯一定义（方案 A：DB 存普通 String，校验全在应用层）。
// 不从 @prisma/client 导入运行时值：客户端组件若导入它，浏览器构建会走
// browser 条件加载 index-browser.js，它 require('.prisma/client/index-browser')，
// 在未生成 Prisma Client 的环境（如 Vercel 构建）会报 Module not found。
// 新增/删除状态时只需改这里 + prisma 的默认值/校验数据。
export const SampleStatus = {
  LOGGED: 'LOGGED',
  PROCESSING: 'PROCESSING',
  FINISHED: 'FINISHED',
  REPORTED: 'REPORTED',
  FAILED: 'FAILED'
} as const;

export const SampleSchema = z.object({
  id: z.string().optional(),
  name: z
    .string()
    .min(3, { message: 'Must be 3 or more characters long' })
    .max(64, { message: 'Must be less then 64 characters' }),
  description: z.string().optional(),
  status: z.enum([
    'LOGGED',
    'PROCESSING',
    'FINISHED',
    'REPORTED',
    'FAILED'
  ])
});

export type Sample = z.infer<typeof SampleSchema>;
