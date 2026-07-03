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
  const setupAction = url.searchParams.get('setup_action');

  if (installationId) {
    const state = url.searchParams.get('state');
    const cookieStore = await cookies();
    const savedState = cookieStore.get('github_setup_state')?.value;

    const isValidState = state && savedState && state === savedState;

    if (!isValidState) {
      if (setupAction === 'install') {
        return new NextResponse('Invalid state parameter. CSRF validation failed.', { status: 403 });
      }
      // If not a verified install (e.g., 'update' from GitHub or missing action),
      // do not update the DB to prevent CSRF bypass linking.
      console.warn('Skipping DB update for installation_id due to missing/invalid state.');
    } else {
      cookieStore.delete('github_setup_state');
      try {
        await db.update(users)
          .set({ githubInstallationId: installationId })
          .where(eq(users.clerkId, userId));
      } catch (error) {
        console.error('Failed to save githubInstallationId:', error);
      }
    }
  }

  return NextResponse.redirect(new URL('/library', req.url));
}
