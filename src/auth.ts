import 'server-only';

import bcrypt from 'bcrypt';
import { betterAuth } from 'better-auth/minimal';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { hashPassword, verifyPassword } from 'better-auth/crypto';
import { nextCookies } from 'better-auth/next-js';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import prisma from '@/lib/db';

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: 'postgresql', transaction: true }),
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    minPasswordLength: 8,
    maxPasswordLength: 64,
    password: {
      hash: hashPassword,
      verify: ({ hash, password }) =>
        /^\$2[ab]\$/.test(hash)
          ? bcrypt.compare(password, hash)
          : verifyPassword({ hash, password })
    }
  },
  plugins: [nextCookies()]
});

const getSession = cache(async () =>
  auth.api.getSession({ headers: await headers() })
);

export async function requireSession() {
  const session = await getSession();
  if (!session) redirect('/login');
  return session;
}
