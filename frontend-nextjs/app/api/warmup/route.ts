import { wakeBackend } from '@/lib/vidya';

/** Called when the playground opens, so the model is booting before the first question. */
export async function POST() {
  await wakeBackend();
  return new Response(null, { status: 204 });
}
