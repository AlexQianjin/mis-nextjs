import { z } from 'zod';

// 与 prisma/schema.prisma 中的 SampleStatus 枚举保持一致。
// 这里用本地定义，而不是从 @prisma/client 导入运行时值：
// 客户端组件若导入 @prisma/client，浏览器构建会走 browser 条件加载
// index-browser.js，它 require('.prisma/client/index-browser')，
// 在未生成 Prisma Client 的环境（如 Vercel 构建）会报 Module not found。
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
