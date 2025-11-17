import { listVoices } from '@/lib/google-tts';

export async function GET() {
  try {
    const voices = await listVoices();
    return new Response(JSON.stringify({ voices }), {
      headers: {
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: 'Failed to fetch voices' }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }
}
