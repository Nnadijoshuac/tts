import { synthesizeSpeech } from '@/lib/google-tts';

export async function POST(request) {
  try {
    const { text, voice } = await request.json();
    const audioContent = await synthesizeSpeech(text, voice);
    return new Response(audioContent, {
      headers: {
        'Content-Type': 'audio/mpeg',
      },
    });
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: 'Failed to synthesize speech' }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }
}
