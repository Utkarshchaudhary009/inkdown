import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET(req: Request) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.redirect(new URL('/sign-in', req.url));
  }

  const appName = process.env.NEXT_PUBLIC_GITHUB_APP_NAME;
  if (!appName) {
    return new NextResponse('GitHub App Name not configured', { status: 500 });
  }

  const state = crypto.randomUUID();

  const cookieStore = await cookies();
  cookieStore.set('github_setup_state', state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 15, // 15 minutes
    path: '/'
  });

  const installUrl = `https://github.com/apps/${appName}/installations/new?state=${state}`;

  return NextResponse.redirect(installUrl);
}
