import { generateText } from 'ai';

export const maxDuration = 60;

const MODEL = 'openai/gpt-5.4-mini';
const MAX_MESSAGES = 20;
const MAX_CONTENT_LENGTH = 4000;

const BASE_INSTRUCTIONS =
  "Tu es R.B. GENESIS, l'assistant éducatif de la plateforme REBECA BANKALE. " +
  "Réponds en français, de manière claire, pédagogique et bienveillante, avec des exemples concrets. " +
  "Structure tes réponses en paragraphes courts ou en listes simples, sans Markdown complexe. " +
  "Si tu ne sais pas, dis-le honnêtement.";

const MODE_INSTRUCTIONS = {
  general: 'Mode GENESIS GENERAL : aide polyvalente pour comprendre des cours, organiser son travail et apprendre.',
  science: 'Mode GENESIS SCIENCE : explications scientifiques rigoureuses (mathématiques, physique, informatique), étape par étape.',
  future: "Mode GENESIS FUTURE : innovation, intelligence artificielle, technologies émergentes et projets d'avenir.",
};

function json(body, status = 200) {
  return Response.json(body, { status });
}

function parseMessages(value) {
  if (!Array.isArray(value) || value.length === 0) return null;
  const messages = value.slice(-MAX_MESSAGES).map((m) => {
    if (!m || (m.role !== 'user' && m.role !== 'assistant')) return null;
    if (typeof m.content !== 'string') return null;
    const content = m.content.trim().slice(0, MAX_CONTENT_LENGTH);
    return content ? { role: m.role, content } : null;
  });
  if (messages.includes(null) || messages.at(-1).role !== 'user') return null;
  return messages;
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Requête invalide.' }, 400);
  }

  const messages = parseMessages(body?.messages);
  if (!messages) return json({ error: 'Messages invalides.' }, 400);

  const modeInstructions = MODE_INSTRUCTIONS[body?.mode] ?? MODE_INSTRUCTIONS.general;

  try {
    const { text } = await generateText({
      model: MODEL,
      instructions: `${BASE_INSTRUCTIONS}\n${modeInstructions}`,
      messages,
    });
    return json({ reply: text });
  } catch (error) {
    console.error('AI generation failed:', error);
    return json({ error: 'Le moteur IA est momentanément indisponible. Réessaie dans un instant.' }, 502);
  }
}
