'use server';

import { revalidatePath } from 'next/cache';
import { randomUUID } from 'node:crypto';
import { hashPassword } from 'better-auth/crypto';

import { requireSession } from '@/auth';

import prisma from '@/lib/db';

import type { User } from '@prisma/client';
import type { User as ZodUser } from './UserSchema';
import { UserSchema } from './UserSchema';

// type ReturnType = {
//   message: string;
//   errors?: Record<string, unknown>;
// };

export async function getUsers(
  search: string,
  offset: number
): Promise<{
  users: User[];
  newOffset: number | null;
  totalUsers: number;
}> {
  await requireSession();
  // Always search the full table, not per page
  // .select()
  //       .from(samples)
  //       .where(ilike(samples.name, `%${search}%`))
  //       .limit(1000)
  if (search) {
    const users: User[] = await prisma.user.findMany({
      where: { name: { contains: search } },
      take: 1000
    });
    return {
      users: users,
      newOffset: null,
      totalUsers: 0
    };
  }

  if (offset === null) {
    return { users: [], newOffset: null, totalUsers: 0 };
  }

  const totalUsers = await prisma.user.count();
  const moreUsers = await prisma.user.findMany({
    skip: offset,
    take: 5
  });
  const newOffset = moreUsers.length >= 5 ? offset + 5 : null;

  return {
    users: moreUsers,
    newOffset,
    totalUsers: totalUsers
  };
}

export async function editUser(formData: ZodUser) {
  await requireSession();
  const parsed = UserSchema.safeParse(formData);
  if (!parsed.success) {
    return 'Check the user details and try again.';
  }
  const { id, name, email, password } = parsed.data;
  const normalizedEmail = email.toLowerCase();

  try {
    const hash = await hashPassword(password);
    if (id) {
      await prisma.$transaction(async (tx) => {
        await tx.user.updateMany({
          where: { id, email: { not: normalizedEmail } },
          data: { emailVerified: false }
        });
        await tx.user.update({
          where: { id },
          data: { name, email: normalizedEmail }
        });
        await tx.account.upsert({
          where: { providerId_accountId: { providerId: 'credential', accountId: id } },
          update: { password: hash },
          create: { userId: id, providerId: 'credential', accountId: id, password: hash }
        });
        await tx.session.deleteMany({ where: { userId: id } });
      });
    } else {
      const userId = randomUUID();
      await prisma.user.create({
        data: {
          id: userId,
          name,
          email: normalizedEmail,
          accounts: {
            create: { providerId: 'credential', accountId: userId, password: hash }
          }
        }
      });
    }

    return null;
  } catch {
    return 'Could not save the user. Check that the email address is available.';
  }
}

export async function deleteUser(formData: FormData) {
  await requireSession();
  const id = formData.get('id') as string;
  await prisma.user.delete({ where: { id: id } });
  revalidatePath('/');
}
