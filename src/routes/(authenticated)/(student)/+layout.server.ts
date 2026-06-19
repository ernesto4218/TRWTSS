export function load({ locals }) {
	// You can now access data stored in locals
	// e.g., if you set locals.user in hooks.server.js

	return {
		user: locals.user
	};
}
