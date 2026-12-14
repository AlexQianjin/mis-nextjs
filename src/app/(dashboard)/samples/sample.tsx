// import Image from 'next/image';
import { Badge } from '@/components/ui/badge';

import { TableCell, TableRow } from '@/components/ui/table';
import type { Sample } from '@prisma/client';
import { DialogEdit } from './sample-edit';
import { DialogDelete } from './sample-delete';
import { SampleSchema, SampleStatus } from './SampleSchema';

export function Sample({ sample }: { sample: Sample }) {
  // DB 里 status 是普通 string，读入 UI 时用应用层 schema 校验成字面量联合。
  // 非法值回退到 LOGGED，避免脏数据让整行渲染崩掉。
  const statusResult = SampleSchema.shape.status.safeParse(sample.status);

  return (
    <TableRow>
      <TableCell className="font-medium">{sample.name}</TableCell>
      <TableCell className="font-medium">{sample.description}</TableCell>
      <TableCell>
        <Badge variant="outline" className="capitalize">
          {sample.status}
        </Badge>
      </TableCell>
      <TableCell
        className="hidden md:table-cell"
        suppressHydrationWarning={true}
      >
        {sample.createdAt?.toLocaleString()}
      </TableCell>
      <TableCell className="flex gap-2">
        <DialogEdit
          sample={{
            id: sample.id,
            name: sample.name,
            description: sample.description || '',
            status: statusResult.success ? statusResult.data : SampleStatus.LOGGED
          }}
        />
        <DialogDelete sample={sample} />
      </TableCell>
    </TableRow>
  );
}
