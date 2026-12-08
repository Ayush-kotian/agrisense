import express from 'express';
import axios from 'axios';

const router = express.Router();

/**
 * Splits long text into natural sentence/clause chunks <= 175 characters
 * so TTS pronunciation flows smoothly without stammering or word breaks.
 */
const splitTextIntoNaturalChunks = (text, maxLen = 175) => {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  if (clean.length <= maxLen) return [clean];

  const sentences = clean.split(/(?<=[.!?।,])\s+/);
  const chunks = [];
  let current = '';

  for (const part of sentences) {
    if (part.length > maxLen) {
      if (current) {
        chunks.push(current.trim());
        current = '';
      }
      const words = part.split(' ');
      for (const word of words) {
        if ((current + ' ' + word).trim().length > maxLen) {
          if (current) chunks.push(current.trim());
          current = word;
        } else {
          current = (current + ' ' + word).trim();
        }
      }
    } else if ((current + ' ' + part).trim().length > maxLen) {
      if (current) chunks.push(current.trim());
      current = part;
    } else {
      current = (current + ' ' + part).trim();
    }
  }
  if (current) chunks.push(current.trim());
  return chunks;
};

/**
 * GET /api/voice/tts?lang=kn|en&text=...
 * Streams fluent natural Kannada or Indian English MP3 speech without CORS/length stammering.
 */
router.get('/tts', async (req, res) => {
  try {
    const text = (req.query.text || '').toString().trim();
    const lang = req.query.lang === 'kn' ? 'kn' : 'en';

    if (!text) {
      return res.status(400).json({ message: 'Text query parameter is required.' });
    }

    const chunks = splitTextIntoNaturalChunks(text, 175);
    const tl = lang === 'kn' ? 'kn' : 'en';
    const tld = lang === 'kn' ? 'com' : 'co.in';

    const audioBuffers = [];
    for (const chunk of chunks) {
      const ttsUrl = `https://translate.google.${tld}/translate_tts?ie=UTF-8&tl=${tl}&client=tw-ob&q=${encodeURIComponent(chunk)}`;
      const response = await axios.get(ttsUrl, {
        responseType: 'arraybuffer',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Accept': 'audio/mpeg'
        },
        timeout: 8000
      });
      audioBuffers.push(Buffer.from(response.data));
    }

    const mergedAudio = Buffer.concat(audioBuffers);
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Length', mergedAudio.length);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    return res.send(mergedAudio);
  } catch (err) {
    console.warn('[Voice TTS Proxy Warning]', err.message);
    return res.status(503).json({ message: 'Voice audio stream temporarily unavailable.' });
  }
});

export default router;
