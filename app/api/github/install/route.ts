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
    return NextResponse.json({ error: 'GitHub App name not configured' }, { status: 500 });
  }

  // Generate a secure random state
  const state = crypto.randomUUID();

  // Store the state in an HttpOnly cookie
  const cookieStore = await cookies();
  cookieStore.set('github_install_state', state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 15, // 15 minutes
  });

  const installUrl = new URL(`https://github.com/apps/${appName}/installations/new`);
  installUrl.searchParams.set('state', state);

  return NextResponse.redirect(installUrl);
}
