import { redirect, error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { SystemServices } from '$lib/server/services/system.services';
import { createDb } from '$lib/server/db-client';

export const load: PageServerLoad = async ({ locals, platform, params }) => {
  if (!locals.user) {
    throw redirect(302, '/auth');
  }

  //@ts-ignore
  if (!platform?.env?.DB) {
    throw error(500, 'DB binding is not configured');
  }

  //@ts-ignore
  const db = createDb(platform.env.DB);
  const historyId = params.id;

  const history = await SystemServices.getHistoryId(db, locals.user.id, historyId);
  console.log("history ", history);
  return {
    history
  };
};
