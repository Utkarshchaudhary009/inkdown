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
  const state = url.searchParams.get('state');

  if (installationId) {
    const cookieStore = await cookies();
    const savedState = cookieStore.get('github_setup_state')?.value;

    if (!state || !savedState || state !== savedState) {
      console.error('CSRF validation failed for GitHub App installation');
      return new NextResponse('Invalid state parameter', { status: 403 });
    }

    // Clear the state cookie after successful validation
    cookieStore.delete('github_setup_state');

    try {
      await db.update(users)
        .set({ githubInstallationId: installationId })
        .where(eq(users.clerkId, userId));
    } catch (error) {
      console.error('Failed to save githubInstallationId:', error);
      // Even if it fails, maybe we should log and proceed, but ideally it works.
    }
  }

  return NextResponse.redirect(new URL('/library', req.url));
}
