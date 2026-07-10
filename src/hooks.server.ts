import { redirect, type Handle } from '@sveltejs/kit';
import { sequence } from '@sveltejs/kit/hooks';
import { building } from '$app/environment';
import { createAuth } from '$lib/server/auth';
import { svelteKitHandler } from 'better-auth/svelte-kit';
import { AuthServices } from '$lib/server/services/auth.services';
import { drizzle } from 'drizzle-orm/d1';
import * as schema from '$lib/server/db/schema';
import * as authschema from '$lib/server/db/auth.schema';

const fullSchema = { ...schema, ...authschema };

// 1. Auth Handle: Populates locals
const authHandle: Handle = async ({ event, resolve }) => {
	//@ts-ignore
	if (!event.platform?.env?.DB)
		throw new Error('D1 binding "DB" not found - are you running with wrangler?');

	//@ts-ignore
	const rawDB = event.platform.env.DB;

	event.locals.auth = createAuth(rawDB);
	const drizzleDB = drizzle(rawDB, { schema: fullSchema });

	// Fetch session and populate locals
	const session = await event.locals.auth.api.getSession({ headers: event.request.headers });

	if (session?.user) {
		event.locals.session = session.session;
		event.locals.user = session.user;
		event.locals.account = await AuthServices.getAccountsByUserId(drizzleDB, session.user.id);
	} else {
		//@ts-ignore
		event.locals.session = null;
		//@ts-ignore
		event.locals.user = null;
		//@ts-ignore
		event.locals.account = null;
	}

	return resolve(event);
};

const authorizationHandle: Handle = async ({ event, resolve }) => {
	const { session, account } = event.locals;
	const routeId = event.route.id || '';
	const pathname = event.url.pathname;

	// EXCLUDE root path from authentication requirement
	const isRootRoute = pathname === '/';

	const requiresAuth =
		!isRootRoute &&
		(routeId.includes('(authenticated)') ||
			routeId.includes('(admin)') ||
			routeId.includes('(student)'));

	// Redirect to login if protected and no session
	if (requiresAuth && !session) {
		throw redirect(303, '/auth');
	}

	// Redirect logic for logged-in users
	if (session && account) {
		const isAdmin = account.some((a: any) => a.scope === 'admin');
		const isStudent = account.some((a: any) => a.scope === 'student');

		// Redirect from auth page if already logged in
		if (pathname === '/auth') {
			if (isAdmin) throw redirect(303, '/admin');
			if (isStudent) throw redirect(303, '/student');
			throw redirect(303, '/unauthorized');
		}

		// Enforce RBAC
		if (routeId.includes('(admin)') && !isAdmin) {
			throw redirect(303, isStudent ? '/student' : '/unauthorized');
		}
		if (routeId.includes('(student)') && !isStudent && !isAdmin) {
			throw redirect(303, '/unauthorized');
		}
	}

	return resolve(event);
};

// 3. Chain with sequence
export const handle: Handle = sequence(
	authHandle,
	(input) => svelteKitHandler({ ...input, auth: input.event.locals.auth, building }),
	authorizationHandle
);
