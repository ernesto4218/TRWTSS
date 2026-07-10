import { fail, redirect } from '@sveltejs/kit';
import { APIError } from 'better-auth/api';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = (event) => {
	if (event.locals.user) {
		// 1. Send logged-in users to the root.
		// Your hooks.server.ts will catch this and route them to their specific dashboard!
		throw redirect(303, '/');
	}
	return {};
};

export const actions: Actions = {
	signInEmail: async (event) => {
		const { auth } = event.locals;

		const formData = await event.request.formData();
		const email = formData.get('email')?.toString() ?? '';
		const password = formData.get('password')?.toString() ?? '';

		try {
			await auth.api.signInEmail({
				body: {
					email,
					password,
					callbackURL: '/auth/verification-success'
				},
				// 2. CRITICAL: Pass the request headers so Better Auth can set the session cookie
				headers: event.request.headers
			});
		} catch (error) {
			console.error('Sign-in error:', error);
			if (error instanceof APIError) {
				return fail(400, { message: error.message || 'Signin failed' });
			}
			return fail(500, { message: 'Unexpected error' });
		}

		// 3. Redirect to root. The hook will calculate their scope and route them!
		throw redirect(303, '/auth');
	},

	signUpEmail: async (event) => {
		const { auth } = event.locals;

		const formData = await event.request.formData();
		const email = formData.get('email')?.toString() ?? '';
		const password = formData.get('password')?.toString() ?? '';
		const name = formData.get('name')?.toString() ?? '';

		try {
			await auth.api.signUpEmail({
				body: {
					email,
					password,
					name,
					callbackURL: '/auth/verification-success'
				},
				// 2. CRITICAL: Pass the request headers here too
				headers: event.request.headers
			});
		} catch (error) {
			console.error('Sign-up error:', error);
			if (error instanceof APIError) {
				return fail(400, { message: error.message || 'Registration failed' });
			}
			return fail(500, { message: 'Unexpected error' });
		}

		// 3. Redirect to root.
		throw redirect(303, '/');
	}
};
