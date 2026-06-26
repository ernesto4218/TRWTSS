import { json, error, redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { GoogleGenAI } from '@google/genai';
import { createDb } from '$lib/server/db-client';
import { SystemServices } from '$lib/server/services/system.services';

// --- Program registry ---
const PROGRAM_MAP: Record<string, { fullName: string; field: string }> = {
  BSIS: {
    fullName: 'Bachelor of Science in Information Systems',
    field: 'information systems, software development, data management, cybersecurity, and IT infrastructure',
  },
  BSM: {
    fullName: 'Bachelor of Science in Midwifery',
    field: 'midwifery, maternal and newborn care, reproductive health, obstetrics, and community health nursing',
  },
  BPED: {
    fullName: 'Bachelor of Physical Education',
    field: 'physical education, sports science, health and wellness, kinesiology, and curriculum development',
  },
  BSBIO: {
    fullName: 'Bachelor of Science in Biology',
    field: 'biology, ecology, microbiology, environmental science, and life sciences',
  },
};

// --- Types ---
interface RequestBody {
  program: string;
  category: string;
  keyword: string;
  context: string;
}

interface ThesisTopic {
  title: string;
}

interface AIResponse {
  topics: ThesisTopic[];
}

// --- Helpers ---
function buildSystemPrompt(fullName: string, field: string): string {
  return `You are an expert academic thesis advisor specializing in ${fullName} (${field}).

Your task is to generate exactly 3 original, relevant, and researchable thesis topics based on the student's provided program, category, and keywords.

Rules:
- Each topic must be directly relevant to ${fullName} and grounded in the provided category and keywords.
- Topics must be specific, actionable, and appropriate for an undergraduate thesis.
- Avoid vague or overly broad titles. Prefer focused, real-world problem-oriented topics.
- Do not repeat or slightly rephrase the same idea across topics.

CRITICAL: Respond ONLY with a raw valid JSON object. No markdown, no code fences, no explanation, no prose — just the JSON:
{
  "topics": [
    { "title": "Full thesis title here" },
    { "title": "Full thesis title here" },
    { "title": "Full thesis title here" }
  ]
}`;
}

function stripMarkdown(text: string): string {
  return text
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();
}

// --- Route handler ---
export const POST: RequestHandler = async ({ request, platform, locals }) => {
  const env = platform?.env as Record<string, unknown> | undefined;

  if (!env?.DB) {
    throw error(500, 'Database binding is not configured');
  }

  if (!locals.user) {
    throw redirect(302, '/auth');
  }

  const apiKey = env.GEMINI_API_KEY as string | undefined;
  console.log("API KEY : ", apiKey);
  if (!apiKey) {
    throw error(500, 'Gemini API key is not configured');
  }

  try {
    const body = (await request.json()) as RequestBody;
    const { program, category, keyword, context } = body;

    console.log("Program ", program);
    console.log("category ", category);
    console.log("keyword ", keyword);
    console.log("context ", context);

    if (!program || typeof program !== 'string' || program.trim() === '') {
      return json({ message: 'Invalid data: program is required.' }, { status: 400 });
    }

    const normalizedProgram = program.trim().toUpperCase();
    const programInfo = PROGRAM_MAP[normalizedProgram];

    if (!programInfo) {
      return json(
        {
          message: `Unsupported program "${program}". Valid options: ${Object.keys(PROGRAM_MAP).join(', ')}.`,
        },
        { status: 400 }
      );
    }

    if (!category?.trim() || !keyword?.trim()) {
      return json({ message: 'Invalid data: category and keyword are required.' }, { status: 400 });
    }
    
    //@ts-ignore
    const db = createDb(platform.env.DB);
    const ai = new GoogleGenAI({ apiKey });
    const user = locals.user;

    const userPrompt = [
      `Program: ${programInfo.fullName} (${normalizedProgram})`,
      `Category: ${category.trim()}`,
      `Keyword(s): ${keyword.trim()}`,
      context?.trim() ? `Additional Context: ${context.trim()}` : null,
    ]
      .filter(Boolean)
      .join('\n');

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: userPrompt,
      config: {
        systemInstruction: buildSystemPrompt(programInfo.fullName, programInfo.field),
        temperature: 0.7,
      },
    });

    const rawText = stripMarkdown(response.text ?? '');
    console.log('[Raw AI output]:', JSON.stringify(rawText));
    
    const cleaned = stripMarkdown(rawText);
    console.log('[Cleaned]:', JSON.stringify(cleaned));

    let parsed: AIResponse;
    try {
      parsed = JSON.parse(rawText) as AIResponse;
    } catch {
      console.error('[Parse Error] Raw output:', rawText);
      return json({ message: 'System returned an unexpected format. Please try again.' }, { status: 502 });
    }

    if (!Array.isArray(parsed.topics) || parsed.topics.length === 0) {
      return json({ message: 'System did not return valid topics. Please try again.' }, { status: 502 });
    }

    const history = await SystemServices.insertHistory(db, program, category, keyword, rawText, cleaned, context, user.id);

    return json({ success: true, program: normalizedProgram, topics: parsed.topics, history }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[POST /thesis/generate] Failed:', message);
    return json(
      { message: 'An unexpected error occurred while generating thesis topics.' },
      { status: 500 }
    );
  }
};