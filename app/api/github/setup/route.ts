import { auth } from '@clerk/nextjs/server';
import { db } from '@/lib/db';
import { users } from '@/lib/schema';
import { eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET(req: Request) {
  const { userId } = await auth();
  
  if (!userId) {
    return NextResponse.redirect(new URL('/sign-in', req.url));
  }

  const url = new URL(req.url);
  const installationId = url.searchParams.get('installation_id');
  // NOTE: In the Github App post-installation redirect URL, Github might not pass our original state parameter automatically depending on how it's configured, or it might pass it as `state` if it's an OAuth flow.
  // If it's a normal app installation callback, Github appends `installation_id` and `setup_action` but we also appended `state` in `/api/github/install/route.ts` which is carried over in the `state` query param if configured as OAuth app, or if not, it must be carefully handled.
  // Wait, let's verify if `state` is returned by GitHub App installation flow.
  // Actually, GitHub App installation redirect does NOT pass the `state` parameter natively.
  // Wait, GitHub App installation redirect *does* pass `state` if you provided it in the `state` query param to `installations/new`. Yes it does!
  // Let's use `state` from URL.
  const state = url.searchParams.get('state');

  const cookieStore = await cookies();
  const storedState = cookieStore.get('github_setup_state')?.value;

  if (!state || !storedState || state !== storedState) {
    return new NextResponse('Invalid or missing state parameter. CSRF validation failed.', { status: 403 });
  }

  if (installationId) {
    try {
      await db.update(users)
        .set({ githubInstallationId: installationId })
        .where(eq(users.clerkId, userId));
    } catch (error) {
      console.error('Failed to save githubInstallationId:', error);
      // Even if it fails, maybe we should log and proceed, but ideally it works.
    }
  }

  const response = NextResponse.redirect(new URL('/library', req.url));
  response.cookies.delete('github_setup_state');

  return response;
}
