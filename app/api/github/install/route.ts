import { auth } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import crypto from 'crypto';

export async function GET(req: Request) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.redirect(new URL('/sign-in', req.url));
  }

  const appName = process.env.NEXT_PUBLIC_GITHUB_APP_NAME;

  if (!appName) {
    return new NextResponse('GitHub App Name is not configured', { status: 500 });
  }

  // Generate a random state string to prevent CSRF
  const state = crypto.randomBytes(32).toString('hex');

  const githubInstallUrl = new URL(`https://github.com/apps/${appName}/installations/new`);
  githubInstallUrl.searchParams.set('state', state);

  const response = NextResponse.redirect(githubInstallUrl);

  // Set an HttpOnly cookie with the state
  response.cookies.set('github_setup_state', state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 15, // 15 minutes
    path: '/',
  });

  return response;
}
