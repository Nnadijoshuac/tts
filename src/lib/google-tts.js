const textToSpeech = require('@google-cloud/text-to-speech');

// Parse the service account JSON from the environment variable
let credentials = {};
if (process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON) {
  try {
    credentials = JSON.parse(process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON);
  } catch (e) {
    console.error('Error parsing GOOGLE_APPLICATION_CREDENTIALS_JSON:', e);
  }
}

const client = new textToSpeech.TextToSpeechClient({ credentials });

export async function synthesizeSpeech(text, voice) {
  try {
    const MAX_TEXT_LENGTH = 3900; // A bit less than 4000 bytes to be safe

    let audioContents = [];
    let currentText = text;

    while (currentText.length > 0) {
      let chunk = currentText.substring(0, MAX_TEXT_LENGTH);
      let remainingText = currentText.substring(MAX_TEXT_LENGTH);

      // Try to split at a sentence boundary if possible to make it sound more natural
      if (remainingText.length > 0) {
        const lastPeriodIndex = chunk.lastIndexOf('.');
        const lastQuestionMarkIndex = chunk.lastIndexOf('?');
        const lastExclamationMarkIndex = chunk.lastIndexOf('!');
        const lastNewlineIndex = chunk.lastIndexOf('\n');

        const splitIndex = Math.max(lastPeriodIndex, lastQuestionMarkIndex, lastExclamationMarkIndex, lastNewlineIndex);

        // Only split if it's not too early in the chunk (e.g., at least 80% of MAX_TEXT_LENGTH)
        if (splitIndex !== -1 && splitIndex > MAX_TEXT_LENGTH * 0.8) {
          remainingText = chunk.substring(splitIndex + 1) + remainingText;
          chunk = chunk.substring(0, splitIndex + 1);
        }
      }

      const request = {
        input: { text: chunk },
        voice: {
          languageCode: voice?.languageCode || 'en-US',
          name: voice?.name || 'en-US-Standard-D',
          ssmlGender: voice?.ssmlGender || 'NEUTRAL'
        },
        audioConfig: { audioEncoding: 'MP3' },
        model: 'text-to-speech-1', // Add the model name here
      };

      console.log('TTS Request:', JSON.stringify(request, null, 2));

      const [response] = await client.synthesizeSpeech(request);
      audioContents.push(response.audioContent);

      currentText = remainingText.trim(); // Trim to remove leading whitespace from next chunk
    }

    // Concatenate all audio contents
    // The Google Cloud TTS API returns audioContent as a base64-encoded string.
    // We need to convert base64 to Buffer, concatenate, then convert back to base64.
    const combinedAudioBuffer = Buffer.concat(audioContents.map(ac => Buffer.from(ac, 'base64')));
    return combinedAudioBuffer.toString('base64');

  } catch (error) {
    console.error('Error synthesizing speech with Google Cloud TTS API:', error);
    throw error; // Re-throw the error so the API route can handle it
  }
}

export async function listVoices() {
  try {
    const [result] = await client.listVoices({});
    return result.voices;
  } catch (error) {
    console.error('Error fetching voices from Google Cloud TTS API:', error);
    return []; // Return an empty array in case of an error
  }
}
