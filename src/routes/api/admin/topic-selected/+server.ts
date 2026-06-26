import { json, error, redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { createDb } from '$lib/server/db-client';
import { ThesisServices } from '$lib/server/services/thesis.services';
import { SystemServices } from '$lib/server/services/system.services';

export const POST: RequestHandler = async ({ request, platform, locals }) => {
  //@ts-ignore
  if (!platform?.env?.DB) {
    throw error(500, 'Database binding is not configured');
  }

   if (!locals.user) {
      throw redirect(302, '/auth');
    }
  

  try {
    const body = (await request.json()) as { topic: string, id: string };
    const { topic, id } = body;

    if (!topic || typeof topic !== 'string' || topic.trim() === '') {
      return json({ message: 'Invalid topic provided.' }, { status: 400 });
    }

     if (!id || typeof id !== 'string' || id.trim() === '') {
      return json({ message: 'Invalid id provided.' }, { status: 400 });
    }

    //@ts-ignore
    const db = createDb(platform.env.DB);
    const result = await SystemServices.updateHistoryTopic(db, id, locals.user.id, topic);

    return json({ success: true, result: result }, { status: 201 });
  } catch (err: any) {
    console.error('Failed to update history:', err);

    if (err.message?.includes('UNIQUE constraint failed') || err.message?.includes('D1_ERROR')) {
      return json(
        {
          message: 'This topic already exists.',
          errors: { newCategoryName: 'Duplicate topic' }
        },
        { status: 409 }
      );
    }

    return json(
      { message: 'An unexpected error occurred while saving the history.' },
      { status: 500 }
    );
  }
};
