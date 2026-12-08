import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  Mic, MicOff, Volume2, VolumeX, Sparkles, X, Send,
  Globe, HelpCircle, Radio, Smile
} from 'lucide-react';

// Kannada numeral to standard digit converter
const KANNADA_DIGIT_MAP = {
  '೦': '0', '೧': '1', '೨': '2', '೩': '3', '೪': '4',
  '೫': '5', '೬': '6', '೭': '7', '೮': '8', '೯': '9'
};

// Kannada and English spoken number words mapping
const SPOKEN_NUMBER_WORDS = {
  'ಸೊನ್ನೆ': 0, 'ಒಂದು': 1, 'ಎರಡು': 2, 'ಮೂರು': 3, 'ನಾಲ್ಕು': 4,
  'ಐದು': 5, 'ಆರು': 6, 'ಏಳು': 7, 'ಎಂಟು': 8, 'ಒಂಬತ್ತು': 9,
  'ಹತ್ತು': 10, 'ಹನ್ನೊಂದು': 11, 'ಹನ್ನೆರಡು': 12, 'ಹದಿಮೂರು': 13, 'ಹದಿನಾಲ್ಕು': 14,
  'ಹದಿನೈದು': 15, 'ಹದಿನಾರು': 16, 'ಹದಿನೇಳು': 17, 'ಹದಿನೆಂಟು': 18, 'ಹತ್ತೊಂಬತ್ತು': 19,
  'ಇಪ್ಪತ್ತು': 20, 'ಇಪ್ಪತ್ತೈದು': 25, 'ಮೂವತ್ತು': 30, 'ಮೂವತ್ತೈದು': 35,
  'ನಲವತ್ತು': 40, 'ನಲವತ್ತೆರಡು': 42, 'ನಲವತ್ತೈದು': 45, 'ಐವತ್ತು': 50,
  'ಅರವತ್ತು': 60, 'ಅರವತ್ತೆರಡು': 62, 'ಅರವತ್ತೈದು': 65, 'ಎಪ್ಪತ್ತು': 70, 'ಎಪ್ಪತ್ತೈದು': 75,
  'ಎಂಬತ್ತು': 80, 'ಎಂಬತ್ತೈದು': 85, 'ತೊಂಬತ್ತು': 90, 'ತೊಂಬತ್ತೈದು': 95,
  'ನೂರು': 100, 'ನೂರೈವತ್ತು': 150, 'ನೂರ ಇಪ್ಪತ್ತು': 120, 'ನೂರ ಇಪ್ಪತ್ತೈದು': 125,
  'ಇನ್ನೂರು': 200, 'ಮುನ್ನೂರು': 300, 'ನಾನ್ನೂರು': 400, 'ಐನ್ನೂರು': 500,

  'zero': 0, 'one': 1, 'two': 2, 'three': 3, 'four': 4,
  'five': 5, 'six': 6, 'seven': 7, 'eight': 8, 'nine': 9,
  'ten': 10, 'eleven': 11, 'twelve': 12, 'thirteen': 13, 'fourteen': 14,
  'fifteen': 15, 'sixteen': 16, 'seventeen': 17, 'eighteen': 18, 'nineteen': 19,
  'twenty': 20, 'twenty five': 25, 'thirty': 30, 'thirty five': 35,
  'forty': 40, 'forty two': 42, 'forty five': 45, 'fifty': 50,
  'sixty': 60, 'sixty five': 65, 'seventy': 70, 'seventy five': 75,
  'eighty': 80, 'eighty five': 85, 'ninety': 90, 'ninety five': 95,
  'hundred': 100, 'one hundred': 100, 'one twenty': 120, 'one hundred twenty': 120,
  'one fifty': 150, 'one hundred fifty': 150, 'two hundred': 200
};

const extractNumberFromSpokenText = (text) => {
  if (!text) return null;
  let clean = text.toLowerCase();

  for (const [k, d] of Object.entries(KANNADA_DIGIT_MAP)) {
    clean = clean.replaceAll(k, d);
  }

  clean = clean.replace(/\s*(point|ಪಾಯಿಂಟ್)\s*/gi, '.');

  const directMatch = clean.match(/(\d+(\.\d+)?)/);
  if (directMatch) return Number(directMatch[0]);

  for (const [word, val] of Object.entries(SPOKEN_NUMBER_WORDS)) {
    if (clean.includes(word)) return val;
  }

  return null;
};

// Strictly Restricted 9 Karnataka Districts with regional slang variants
const KARNATAKA_DISTRICTS = [
  { name: 'Chikkaballapura', regex: /chikkaballapur|chikkaballapura|chickaballapur|chikballapur|ಚಿಕ್ಕಬಳ್ಳಾಪುರ/i },
  { name: 'Udupi', regex: /udupi|udipi|ಉಡುಪಿ/i },
  { name: 'Dakshina Kannada', regex: /mangalore|mangaluru|manglore|dakshina kannada|ಮಂಗಳೂರು|ದಕ್ಷಿಣ ಕನ್ನಡ/i },
  { name: 'Kodagu', regex: /coorg|kodagu|ಕೊಡಗು/i },
  { name: 'Bengaluru Rural', regex: /bengaluru rural|bangalore rural|bengluru rural|ಬೆಂಗಳೂರು ಗ್ರಾಮಾಂತರ/i },
  { name: 'Bengaluru Urban', regex: /bengaluru urban|bangalore urban|bengluru urban|bangalore|bengaluru|bengluru|ಬೆಂಗಳೂರು ನಗರ|ಬೆಂಗಳೂರು/i },
  { name: 'Shivamogga', regex: /shimoga|shivamogga|shivmogga|ಶಿವಮೊಗ್ಗ/i },
  { name: 'Mysuru', regex: /mysore|mysuru|ಮೈಸೂರು/i },
  { name: 'Mandya', regex: /mandya|manday|ಮಂಡ್ಯ/i }
];

const setNativeInputValue = (element, value) => {
  if (!element) return false;
  const valueSetter = Object.getOwnPropertyDescriptor(element, 'value') ||
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), 'value');
  if (valueSetter && valueSetter.set) {
    valueSetter.set.call(element, value);
  } else {
    element.value = value;
  }
  element.dispatchEvent(new Event('input', { bubbles: true }));
  element.dispatchEvent(new Event('change', { bubbles: true }));
  return true;
};

// Clean emojis & markdown formatting so speech synthesis never stammers on symbols
const sanitizeForSmoothSpeech = (text) => {
  return (text || '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .replace(/[*_#`~[\]()]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
};

const isWakeWordSpoken = (text) => {
  const raw = (text || '').toLowerCase().trim();
  return (
    /\b(hi|hey|hai|high|hello|ok|okay)\s*(agri|agree|agrisense|agri\s*agent|agi|agra)\b/i.test(raw) ||
    /ಹಾಯ್\s*(ಅಗ್ರಿ|ಆಗ್ರಿ|ಅಗ್ರಿ\s*ಏಜೆಂಟ್)|ಹೇ\s*(ಅಗ್ರಿ|ಆಗ್ರಿ)|ಅಗ್ರಿ\s*ಏಜೆಂಟ್|ಹಲೋ\s*ಅಗ್ರಿ/i.test(raw)
  );
};

const stripWakeWordPrefix = (text) => {
  return (text || '')
    .replace(/\b(hi|hey|hai|high|hello|ok|okay)\s*(agri|agree|agrisense|agri\s*agent|agi|agra)\b/gi, '')
    .replace(/ಹಾಯ್\s*(ಅಗ್ರಿ|ಆಗ್ರಿ|ಅಗ್ರಿ\s*ಏಜೆಂಟ್)|ಹೇ\s*(ಅಗ್ರಿ|ಆಗ್ರಿ)|ಅಗ್ರಿ\s*ಏಜೆಂಟ್|ಹಲೋ\s*ಅಗ್ರಿ/gi, '')
    .trim();
};

const isCloseMicCommand = (text) => {
  const raw = (text || '').toLowerCase().trim();
  return (
    /\b(close\s*(?:the\s*)?(?:mic|mike|my|ic|assistant|bot|voice)|stop\s*(?:mic|mike|listening|voice)|turn\s*off\s*(?:the\s*)?mic|mic\s*off|mute\s*mic|bye\s*agri|good\s*bye|close\s*it)\b/i.test(raw) ||
    /^(close|stop|bye)$/i.test(raw) ||
    /ಮೈಕ್\s*(ಬಂದ್|ಆಫ್|ಮುಚ್ಚು|ನಿಲ್ಲಿಸು)|ಸಾಕು\s*(ಮುಚ್ಚು|ನಿಲ್ಲಿಸು)|ಬಂದ್\s*ಮಾಡು|ಮುಚ್ಚು/i.test(raw)
  );
};

export const VoiceAssistantWidget = () => {
  const navigate = useNavigate();
  const { lang, setLanguage } = useLanguage();
  const { logoutUser } = useAuth();

  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [wakeWordEnabled] = useState(true);
  const [transcript, setTranscript] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [textInput, setTextInput] = useState('');

  // Refs prevent stale closures inside continuous Web Speech callbacks
  const recognitionRef = useRef(null);
  const wakeWordRecognitionRef = useRef(null);
  const audioPlayerRef = useRef(null);
  const synthRef = useRef(null);
  const conversationActiveRef = useRef(false);
  const isSpeakingRef = useRef(false);
  const isOpenRef = useRef(false);
  const langRef = useRef(lang);
  const isMutedRef = useRef(isMuted);

  useEffect(() => { langRef.current = lang; }, [lang]);
  useEffect(() => { isOpenRef.current = isOpen; }, [isOpen]);
  useEffect(() => { isMutedRef.current = isMuted; }, [isMuted]);

  // Preload browser speech voices cleanly
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis;
      synthRef.current.getVoices();
      const onVoices = () => synthRef.current?.getVoices();
      synthRef.current.addEventListener?.('voiceschanged', onVoices);
      return () => synthRef.current?.removeEventListener?.('voiceschanged', onVoices);
    }
  }, []);

  const stopSpeaking = () => {
    isSpeakingRef.current = false;
    setIsSpeaking(false);
    if (audioPlayerRef.current) {
      try {
        audioPlayerRef.current.onended = null;
        audioPlayerRef.current.onerror = null;
        audioPlayerRef.current.pause();
        audioPlayerRef.current.currentTime = 0;
      } catch (e) {}
      audioPlayerRef.current = null;
    }
    if (synthRef.current) {
      try { synthRef.current.cancel(); } catch (e) {}
    }
  };

  const pauseActiveRecognition = () => {
    if (recognitionRef.current) {
      try { recognitionRef.current.abort(); } catch (e) {}
    }
    setIsListening(false);
  };

  const startActiveListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition || !conversationActiveRef.current || isSpeakingRef.current) return;

    try {
      // Ensure background wake-word recognizer is stopped before taking mic
      if (wakeWordRecognitionRef.current) {
        try { wakeWordRecognitionRef.current.abort(); } catch (e) {}
        wakeWordRecognitionRef.current = null;
      }
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch (e) {}
      }

      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = langRef.current === 'kn' ? 'kn-IN' : 'en-IN';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event) => {
        const spoken = event.results[0]?.[0]?.transcript?.trim();
        if (!spoken) return;
        setTranscript(spoken);
        handleHumanVoiceCommand(spoken);
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        // Only stop loop on hard permission/mic hardware blocks
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          conversationActiveRef.current = false;
          return;
        }
        // Automatically resume mic if user just paused silently
        if (conversationActiveRef.current && !isSpeakingRef.current && isOpenRef.current) {
          setTimeout(() => startActiveListening(), 350);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        if (conversationActiveRef.current && !isSpeakingRef.current && isOpenRef.current) {
          setTimeout(() => startActiveListening(), 300);
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      setIsListening(false);
    }
  };

  // Fallback Web Speech API with voice pre-matching
  const fallbackBrowserTTS = (cleanText, targetLang, onComplete) => {
    if (!synthRef.current) {
      isSpeakingRef.current = false;
      setIsSpeaking(false);
      onComplete?.();
      return;
    }

    try {
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = targetLang === 'kn' ? 'kn-IN' : 'en-IN';
      utterance.rate = targetLang === 'kn' ? 0.96 : 1.0;
      utterance.pitch = 1.04;

      const voices = synthRef.current.getVoices() || [];
      if (targetLang === 'kn') {
        const knVoice = voices.find(v => v.lang.toLowerCase().startsWith('kn') || v.name.toLowerCase().includes('kannada'));
        if (knVoice) utterance.voice = knVoice;
      } else {
        const enVoice =
          voices.find(v => v.lang === 'en-IN' && v.name.toLowerCase().includes('natural')) ||
          voices.find(v => v.lang === 'en-IN') ||
          voices.find(v => v.lang.startsWith('en'));
        if (enVoice) utterance.voice = enVoice;
      }

      utterance.onstart = () => {
        isSpeakingRef.current = true;
        setIsSpeaking(true);
      };
      utterance.onend = () => {
        isSpeakingRef.current = false;
        setIsSpeaking(false);
        onComplete?.();
      };
      utterance.onerror = () => {
        isSpeakingRef.current = false;
        setIsSpeaking(false);
        onComplete?.();
      };

      synthRef.current.speak(utterance);
    } catch (err) {
      isSpeakingRef.current = false;
      setIsSpeaking(false);
      onComplete?.();
    }
  };

  /**
   * Fluent smooth speech output using backend /api/voice/tts stream (zero stammering)
   * Automatically pauses mic while speaking and turns mic back ON when finished.
   */
  const speak = (text, language = langRef.current, afterSpeak = null) => {
    const cleanText = sanitizeForSmoothSpeech(text);
    const finishAndResumeMic = () => {
      isSpeakingRef.current = false;
      setIsSpeaking(false);
      if (afterSpeak) {
        afterSpeak();
      } else if (conversationActiveRef.current && isOpenRef.current) {
        setTimeout(() => startActiveListening(), 250);
      }
    };

    if (isMutedRef.current || !cleanText) {
      finishAndResumeMic();
      return;
    }

    stopSpeaking();
    // Pause recognition while AI speaks so it doesn't hear itself
    pauseActiveRecognition();
    isSpeakingRef.current = true;
    setIsSpeaking(true);

    try {
      const ttsUrl = `/api/voice/tts?lang=${language === 'kn' ? 'kn' : 'en'}&text=${encodeURIComponent(cleanText)}`;
      const audio = new Audio(ttsUrl);
      audioPlayerRef.current = audio;

      audio.onplay = () => {
        isSpeakingRef.current = true;
        setIsSpeaking(true);
      };
      audio.onended = () => {
        finishAndResumeMic();
      };
      audio.onerror = () => {
        // Fallback to local Web Speech synthesis if backend/network TTS is unavailable
        fallbackBrowserTTS(cleanText, language, finishAndResumeMic);
      };

      audio.play().catch(() => {
        fallbackBrowserTTS(cleanText, language, finishAndResumeMic);
      });
    } catch (err) {
      fallbackBrowserTTS(cleanText, language, finishAndResumeMic);
    }
  };

  const getWarmGreeting = (targetLang) => {
    return targetLang === 'kn'
      ? "ಹಾಯ್, ನಾನು ಅಗ್ರಿ ಏಜೆಂಟ್! ನಿಮ್ಮೊಂದಿಗೆ ಮಾತನಾಡಲು ತುಂಬಾ ಖುಷಿಯಾಗುತ್ತಿದೆ. ನಿಮ್ಮ ಬೆಳೆ, ಮಣ್ಣಿನ ವರದಿ, ರೋಗ ತಪಾಸಣೆ, ಹವಾಮಾನ ಅಥವಾ ಮಾರುಕಟ್ಟೆ ಬೆಲೆ ಬಗ್ಗೆ ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?"
      : "Hi, I am Agri Agent! I'm really glad to help you today. Tell me what you'd like to do — check your soil report, explore crops, inspect leaf health, or view today's weather and mandi prices.";
  };

  // BACKGROUND WAKE WORD LISTENER ("Hi Agri" / "ಹಾಯ್ ಅಗ್ರಿ")
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition || !wakeWordEnabled || isOpen) return;

    let wakeRecognition = null;
    let isDestroyed = false;

    const startWakeWordListener = () => {
      if (isDestroyed || isOpenRef.current || conversationActiveRef.current) return;

      try {
        wakeRecognition = new SpeechRecognition();
        wakeRecognition.continuous = true;
        wakeRecognition.interimResults = false;
        wakeRecognition.lang = langRef.current === 'kn' ? 'kn-IN' : 'en-IN';

        wakeRecognition.onresult = (event) => {
          const lastIdx = event.results.length - 1;
          const heard = event.results[lastIdx]?.[0]?.transcript?.trim() || '';
          if (!heard) return;

          if (isWakeWordSpoken(heard)) {
            isDestroyed = true;
            try { wakeRecognition.abort(); } catch (e) {}
            wakeWordRecognitionRef.current = null;

            const isKannadaWake = /[\u0C80-\u0CFF]/.test(heard);
            const activeLang = isKannadaWake ? 'kn' : langRef.current;
            if (isKannadaWake && langRef.current !== 'kn') {
              setLanguage('kn');
            }

            setIsOpen(true);
            isOpenRef.current = true;
            conversationActiveRef.current = true;
            setTranscript(heard);

            const strippedCmd = stripWakeWordPrefix(heard);
            if (strippedCmd.length > 2) {
              handleHumanVoiceCommand(strippedCmd);
            } else {
              const greeting = getWarmGreeting(activeLang);
              setAiResponse(greeting);
              speak(greeting, activeLang);
            }
          }
        };

        wakeRecognition.onend = () => {
          if (!isDestroyed && !isOpenRef.current && !conversationActiveRef.current) {
            setTimeout(startWakeWordListener, 400);
          }
        };

        wakeRecognition.onerror = () => {
          if (!isDestroyed && !isOpenRef.current && !conversationActiveRef.current) {
            setTimeout(startWakeWordListener, 1000);
          }
        };

        wakeRecognition.start();
        wakeWordRecognitionRef.current = wakeRecognition;
      } catch (err) {
        // Browser hasn't granted ambient mic yet
      }
    };

    startWakeWordListener();

    return () => {
      isDestroyed = true;
      if (wakeWordRecognitionRef.current) {
        try { wakeWordRecognitionRef.current.abort(); } catch (e) {}
        wakeWordRecognitionRef.current = null;
      }
    };
  }, [isOpen, wakeWordEnabled, lang]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      conversationActiveRef.current = false;
      pauseActiveRecognition();
      stopSpeaking();
    };
  }, []);

  // Toggle Mic button inside drawer
  const toggleListening = () => {
    if (isListening || conversationActiveRef.current) {
      conversationActiveRef.current = false;
      stopSpeaking();
      pauseActiveRecognition();
    } else {
      stopSpeaking();
      conversationActiveRef.current = true;
      startActiveListening();
    }
  };

  // HUMAN & EMOTIONAL CONVERSATIONAL INTENT ENGINE
  const handleHumanVoiceCommand = (cmdText) => {
    if (!cmdText) return;
    const currentLang = langRef.current;

    // 1. Check for "Close Mic" / Exit command FIRST
    if (isCloseMicCommand(cmdText)) {
      conversationActiveRef.current = false;
      pauseActiveRecognition();
      const goodbye = currentLang === 'kn'
        ? "ಸರಿ ಗೆಳೆಯರೇ, ನಾನು ಈಗ ಮೈಕ್ ಬಂದ್ ಮಾಡುತ್ತಿದ್ದೇನೆ. ನಿಮ್ಮ ಬೆಳೆಗಳ ಕಾಳಜಿ ವಹಿಸಿ! ಮತ್ತೆ ಸಹಾಯ ಬೇಕಾದಾಗ ಹಾಯ್ ಅಗ್ರಿ ಎಂದು ಕರೆಯಿರಿ."
        : "Alright friend, I'm turning off the mic and closing now. Take great care of your crops, and just say Hi Agri anytime you need me!";
      setAiResponse(goodbye);
      speak(goodbye, currentLang, () => {
        setIsOpen(false);
        isOpenRef.current = false;
      });
      return;
    }

    let raw = stripWakeWordPrefix(cmdText).toLowerCase().trim();

    if (!raw) {
      const reply = getWarmGreeting(currentLang);
      setAiResponse(reply);
      speak(reply, currentLang);
      return;
    }

    // 2. Emotional & Empathetic Farmer Support (Crop worries, gratitude, greetings)
    if (/worried|dying|damaged|loss|problem|sad|stress|scared|help/i.test(raw) ||
        /ಕಷ್ಟ|ನಷ್ಟ|ಹಾಳಾಗಿದೆ|ಬೆಳೆ\s*ಒಣಗಿದೆ|ಬೇಜಾರು|ಚಿಂತೆ|ಸಮಸ್ಯೆ/i.test(raw)) {
      const reply = currentLang === 'kn'
        ? "ಚಿಂತೆ ಮಾಡಬೇಡಿ, ನಾನು ನಿಮ್ಮ ಜೊತೆಗಿದ್ದೇನೆ! ನಾವು ಒಟ್ಟಾಗಿ ಪರಿಹಾರ ಹುಡುಕೋಣ. ಎಲೆಗಳಿಗೆ ತೊಂದರೆ ಇದ್ದರೆ 'ರೋಗ ತಪಾಸಣೆ' ಅಥವಾ ಉತ್ತಮ ಬೆಳೆ ಸಲಹೆಗೆ 'ಬೆಳೆ ಶಿಫಾರಸು' ತೆರೆಯಲು ಹೇಳಿ."
        : "Don't worry at all, I am right here with you! Let's solve this together. If your leaves look unhealthy, say 'Check leaf disease', or say 'Crop recommendations' for tailored soil guidance.";
      setAiResponse(reply);
      speak(reply, currentLang);
      return;
    }

    if (/^(hi|hello|hey|namaste|namaskara|good\s+morning|good\s+evening|how\s+are\s+you)\b/i.test(raw) ||
        /ಹಲೋ|ನಮಸ್ಕಾರ|ನಮಸ್ತೆ|ಹಾಯ್|ಶುಭೋದಯ|ಹೇಗಿದ್ದೀರಾ|ಹೇಗಿದ್ದಿ|ಆರಾಮಿದ್ದೀರಾ|ಆರಾಮಾ|ಏನ್\s*ಸಮಾಚಾರ/i.test(raw)) {
      const reply = currentLang === 'kn'
        ? "ಹಾಯ್! ನಾನು ಅಗ್ರಿ ಏಜೆಂಟ್, ತುಂಬಾ ಖುಷಿಯಾಗಿದ್ದೇನೆ. ನೀವು ಹೇಗಿದ್ದೀರಾ? ನಿಮ್ಮ ಜಮೀನಿನ ಮಣ್ಣು, ಬೆಳೆ, ಹವಾಮಾನ ಅಥವಾ ಮಾರುಕಟ್ಟೆ ದರ ಬಗ್ಗೆ ಮಾತನಾಡೋಣ ಬನ್ನಿ."
        : "Hi there! I'm Agri Agent, doing wonderfully and excited to help you. How are your fields doing today? We can check soil, crops, leaf health, weather, or mandi rates!";
      setAiResponse(reply);
      speak(reply, currentLang);
      return;
    }

    if (/who\s+are\s+you|what\s+can\s+you\s+do|help\s+me/i.test(raw) ||
        /ನೀನು\s+ಯಾರು|ಏನ್\s+ಮಾಡ್ತೀಯ|ಏನು\s+ಮಾಡಬಲ್ಲೆ|ಹೆಲ್ಪ್/i.test(raw)) {
      const reply = currentLang === 'kn'
        ? "ನಾನು ನಿಮ್ಮ ಅಗ್ರಿ ಏಜೆಂಟ್, ನಿಮ್ಮ ಕೃಷಿ ಸ್ನೇಹಿತ! ನೀವು ಸಹಜವಾಗಿ 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ತೋರಿಸು', 'ಯಾವ ಬೆಳೆ ಬೆಳಿಬೇಕು', 'ರೋಗ ನೋಡಬೇಕು', 'ಹವಾಮಾನ ಹೇಗಿದೆ' ಎಂದು ಕೇಳಬಹುದು, ಅಥವಾ 'ಮೈಕ್ ಬಂದ್ ಮಾಡು' ಎಂದರೆ ಸಾಕು."
        : "I am Agri Agent, your friendly farming partner! You can speak naturally like 'Show dashboard', 'What crop grows best?', 'Check leaf disease', 'Weather forecast', or say 'Close mic' whenever you're done.";
      setAiResponse(reply);
      speak(reply, currentLang);
      return;
    }

    if (/thank\s*you|thanks|great|good\s*job|awesome|nice/i.test(raw) || /ಧನ್ಯವಾದ|ತುಂಬಾ\s+ಒಳ್ಳೆಯದು|ಥ್ಯಾಂಕ್ಸ್|ಚೆನ್ನಾಗಿದೆ/i.test(raw)) {
      const reply = currentLang === 'kn'
        ? "ತುಂಬಾ ಧನ್ಯವಾದಗಳು! ನಿಮ್ಮ ಮಾತು ಕೇಳಿ ನನಗೆ ನಿಜಕ್ಕೂ ಸಂತೋಷವಾಯಿತು. ನಿಮ್ಮ ಬೆಳೆ ಸಮೃದ್ಧಿಯಾಗಿರಲಿ. ಬೇರೇನಾದರೂ ಕೇಳಬೇಕೆ?"
        : "You are so welcome! Hearing that makes my day. Wishing you a bountiful harvest — is there anything else you'd like to check?";
      setAiResponse(reply);
      speak(reply, currentLang);
      return;
    }

    // 3. Language Switching
    if (/kannada|ಕನ್ನಡ/i.test(raw)) {
      setLanguage('kn');
      const reply = "ಖಂಡಿತ! ನಾನು ಈಗ ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡುತ್ತಿದ್ದೇನೆ. ನಾನು ಅಗ್ರಿ ಏಜೆಂಟ್, ಹೇಳಿ ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?";
      setAiResponse(reply);
      speak(reply, 'kn');
      return;
    }

    if (/english|ಇಂಗ್ಲಿಷ್/i.test(raw)) {
      setLanguage('en');
      const reply = "Of course! Switched to English. Hi, I'm Agri Agent — how can I assist you next?";
      setAiResponse(reply);
      speak(reply, 'en');
      return;
    }

    // 4. Form Filling with Spoken Numbers & Districts
    if (/nitrogen|nitragen|urea|ಸಾರಜನಕ|ನೈಟ್ರೋಜನ್|ಯೂರಿಯಾ|\bn\b/i.test(raw)) {
      const num = extractNumberFromSpokenText(raw);
      if (num !== null) {
        const input = document.querySelector('input[name="N"]') || document.querySelector('input[name="nitrogen"]');
        if (input) {
          setNativeInputValue(input, num);
          const reply = currentLang === 'kn' ? `ಸರಿ, ಸಾರಜನಕ ಮೌಲ್ಯವನ್ನು ${num} ಎಂದು ಹಾಕಿದ್ದೇನೆ. ಮುಂದೆ ಏನು ಮಾಡೋಣ?` : `Done! I've set Nitrogen to ${num} for you. What's next?`;
          setAiResponse(reply);
          speak(reply, currentLang);
          return;
        }
      }
    }

    if (/phosphorus|phosporus|dap|ರಂಜಕ|ಫಾಸ್ಫರಸ್|\bp\b/i.test(raw)) {
      const num = extractNumberFromSpokenText(raw);
      if (num !== null) {
        const input = document.querySelector('input[name="P"]') || document.querySelector('input[name="phosphorus"]');
        if (input) {
          setNativeInputValue(input, num);
          const reply = currentLang === 'kn' ? `ಸರಿ, ರಂಜಕ ಮೌಲ್ಯವನ್ನು ${num} ಎಂದು ನಮೂದಿಸಿದ್ದೇನೆ.` : `Got it! Phosphorus is now set to ${num}.`;
          setAiResponse(reply);
          speak(reply, currentLang);
          return;
        }
      }
    }

    if (/potassium|potash|ಪೊಟ್ಯಾಷಿಯಂ|ಪೊಟ್ಯಾಶ್|\bk\b/i.test(raw)) {
      const num = extractNumberFromSpokenText(raw);
      if (num !== null) {
        const input = document.querySelector('input[name="K"]') || document.querySelector('input[name="potassium"]');
        if (input) {
          setNativeInputValue(input, num);
          const reply = currentLang === 'kn' ? `ಆಯ್ತು, ಪೊಟ್ಯಾಷಿಯಂ ಮೌಲ್ಯವನ್ನು ${num} ಎಂದು ಹಾಕಿದ್ದೇನೆ.` : `All set! Potassium is updated to ${num}.`;
          setAiResponse(reply);
          speak(reply, currentLang);
          return;
        }
      }
    }

    if (/ph|soil\s+ph|ಪಿಎಚ್|ಪಿ\s*ಎಚ್/i.test(raw)) {
      const num = extractNumberFromSpokenText(raw);
      if (num !== null) {
        const input = document.querySelector('input[name="ph"]');
        if (input) {
          setNativeInputValue(input, num);
          const reply = currentLang === 'kn' ? `ಮಣ್ಣಿನ ಪಿಎಚ್ ಮೌಲ್ಯವನ್ನು ${num} ಎಂದು ನಮೂದಿಸಲಾಗಿದೆ.` : `Sure! Soil pH has been set to ${num}.`;
          setAiResponse(reply);
          speak(reply, currentLang);
          return;
        }
      }
    }

    for (const dist of KARNATAKA_DISTRICTS) {
      if (dist.regex.test(raw)) {
        const select = document.querySelector('select[name="district"]') || document.querySelector('select');
        if (select) {
          setNativeInputValue(select, dist.name);
          const reply = currentLang === 'kn' ? `ಖಂಡಿತ, ${dist.name} ಜಿಲ್ಲೆಯನ್ನು ಆಯ್ಕೆ ಮಾಡಿದ್ದೇನೆ!` : `Selected ${dist.name} district for your farm!`;
          setAiResponse(reply);
          speak(reply, currentLang);
          return;
        }
      }
    }

    if (/submit|predict|calculate|enter|diagnose|search|go|ಸಲ್ಲಿಸು|ಲೆಕ್ಕ|ಲೆಕ್ಕಾಚಾರ|ತಪಾಸಣೆ|ಹುಡುಕು|ಕ್ಲಿಕ್/i.test(raw)) {
      const submitBtn = document.querySelector('button[type="submit"]') ||
        Array.from(document.querySelectorAll('button')).find(b =>
          /predict|diagnose|submit|ಲೆಕ್ಕಾಚಾರ|ಸಲ್ಲಿಸು/i.test(b.innerText)
        );
      if (submitBtn) {
        submitBtn.click();
        const reply = currentLang === 'kn' ? "ಖಂಡಿತ, ಈಗಲೇ ವಿಶ್ಲೇಷಣೆಯನ್ನು ಚಾಲನೆ ಮಾಡುತ್ತಿದ್ದೇನೆ. ಒಂದು ಕ್ಷಣ ನೋಡಿ!" : "Right away! Running your analysis now.";
        setAiResponse(reply);
        speak(reply, currentLang);
        return;
      }
    }

    // 5. NATURAL HUMAN NAVIGATION
    if (/dashboard|dash\s*board|dashbord|home|main|overview|ಡ್ಯಾಶ್|ಡ್ಯಾಶ್‌ಬೋರ್ಡ್|ಮುಖಪುಟ|ಮುಖ್ಯ|ಮೊದಲ\s*ಪುಟ|ಹೋಮ್/i.test(raw)) {
      navigate('/dashboard');
      const reply = currentLang === 'kn' ? "ಖಂಡಿತ, ನಿಮ್ಮ ಮುಖ್ಯ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ತೆರೆಯುತ್ತಿದ್ದೇನೆ! ಇಲ್ಲಿ ನಿಮ್ಮ ಜಮೀನಿನ ಸಂಪೂರ್ಣ ಮಾಹಿತಿ ನೋಡಬಹುದು." : "Opening your Dashboard right now! You can view your soil, weather, and crop summary here.";
      setAiResponse(reply);
      speak(reply, currentLang);
      return;
    }

    if (/crop|crops|recommend|planting|sowing|sow|harvest|ಬೆಳೆ|ಬೆಳೆಗಳು|ಯಾವ\s*ಬೆಳೆ|ಏನ್\s*ಬೆಳಿಬೇಕು|ಬೆಳಿಬೋದು|ಬಿತ್ತನೆ|ಕ್ರಾಪ್|ಫಸಲು/i.test(raw)) {
      navigate('/crop');
      const reply = currentLang === 'kn'
        ? "ನಿಮ್ಮ ಜಮೀನಿನ ಮಣ್ಣು ಮತ್ತು ಹವಾಮಾನಕ್ಕೆ ಯಾವ ಬೆಳೆ ಹೆಚ್ಚು ಲಾಭದಾಯಕ ಎಂದು ನೋಡೋಣ ಬನ್ನಿ!"
        : "Let's open Crop Recommendations and discover which crops thrive best in your soil!";
      setAiResponse(reply);
      speak(reply, currentLang);
      return;
    }

    if (/disease|pest|bug|insect|leaf|leaves|fungus|blight|infection|medicine|spray|ರೋಗ|ಕೀಟ|ಹುಳು|ಹುಳ|ಎಲೆ|ಬೇನೆ|ಕಾಯಿಲೆ|ಚುಕ್ಕೆ|ಔಷಧ|ಔಷಧಿ|ಮದ್ದು|ಸಿಂಪಡಣೆ|ಡಿಸೀಸ್|ಪೆಸ್ಟ್/i.test(raw)) {
      navigate('/pest-detection');
      const reply = currentLang === 'kn'
        ? "ರೋಗ ಪತ್ತೆ ಪುಟವನ್ನು ತೆರೆಯುತ್ತಿದ್ದೇನೆ. ನಿಮ್ಮ ಬೆಳೆಯ ಎಲೆಯ ಫೋಟೋವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ, ತಕ್ಷಣ ರೋಗ ಮತ್ತು ಚಿಕಿತ್ಸೆ ತಿಳಿಯೋಣ."
        : "Opening our Plant Disease Doctor right away! Upload a photo of the leaf and we'll diagnose it together.";
      setAiResponse(reply);
      speak(reply, currentLang);
      return;
    }

    if (/soil|dirt|lab|report|fertility|ಮಣ್ಣು|ಮಣ್ಣಿನ|ವರದಿ|ಟೆಸ್ಟ್|ಲ್ಯಾಬ್|ಸಾಯಿಲ್|ಭೂಮಿ/i.test(raw)) {
      navigate('/soil');
      const reply = currentLang === 'kn'
        ? "ಮಣ್ಣಿನ ಪರೀಕ್ಷಾ ವರದಿ ಪುಟಕ್ಕೆ ಹೋಗೋಣ. ನಿಮ್ಮ ವರದಿಯ ಫೋಟೋ ಅಥವಾ ಪಿಡಿಎಫ್ ಇಲ್ಲಿ ಅಪ್‌ಲೋಡ್ ಮಾಡಬಹುದು."
        : "Opening Soil Analysis! You can upload an image or PDF of your soil lab card here.";
      setAiResponse(reply);
      speak(reply, currentLang);
      return;
    }

    if (/weather|rain|cloud|forecast|climate|ಹವಾಮಾನ|ಮಳೆ|ಬಿಸಿಲು|ಗಾಳಿ|ಮೋಡ|ಮುನ್ಸೂಚನೆ|ವೆದರ್/i.test(raw)) {
      navigate('/weather');
      const reply = currentLang === 'kn'
        ? "ನಿಮ್ಮ ಪ್ರಾಂತ್ಯದ ನೈಜ-ಸಮಯದ ಹವಾಮಾನ ಮತ್ತು ಮುಂದಿನ ಐದು ದಿನಗಳ ಮಳೆ ಮುನ್ಸೂಚನೆ ಇಲ್ಲಿದೆ."
        : "Here is your region's live weather and 5-day agricultural forecast!";
      setAiResponse(reply);
      speak(reply, currentLang);
      return;
    }

    if (/market|mandi|price|rate|apmc|bazaar|cost|ಮಾರುಕಟ್ಟೆ|ಮಂಡಿ|ದರ|ಬೆಲೆ|ರೇಟ್|ಎಪಿಎಂಸಿ|ಮಾರ್ಕೆಟ್|ಧಾರಣೆ/i.test(raw)) {
      navigate('/market');
      const reply = currentLang === 'kn'
        ? "ಇಂದಿನ ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆ ಬೆಲೆಗಳನ್ನು ತೋರಿಸುತ್ತಿದ್ದೇನೆ. ಯಾವ ಬೆಳೆಗೆ ಉತ್ತಮ ಬೆಲೆ ಇದೆ ನೋಡೋಣ."
        : "Opening today's live Karnataka APMC Mandi rates for you!";
      setAiResponse(reply);
      speak(reply, currentLang);
      return;
    }

    if (/profit|yield|income|money|revenue|earnings|returns|ಲಾಭ|ಆದಾಯ|ಇಳುವರಿ|ದುಡ್ಡು|ಹಣ|ಗಳಿಕೆ|ಖರ್ಚು|ಕಮಾಯಿ|ಪ್ರಾಫಿಟ್/i.test(raw)) {
      navigate('/profit');
      const reply = currentLang === 'kn'
        ? "ಬೆಳೆಗಳ ಖರ್ಚು ಮತ್ತು ನಿರೀಕ್ಷಿತ ಲಾಭದ ಲೆಕ್ಕಾಚಾರ ಪುಟವನ್ನು ತೆರೆಯುತ್ತಿದ್ದೇನೆ."
        : "Opening the Profit and Yield Matrix so you can plan the highest returns!";
      setAiResponse(reply);
      speak(reply, currentLang);
      return;
    }

    if (/history|past|record|saved|previous|ಇತಿಹಾಸ|ಹಿಂದಿನ|ದಾಖಲೆ|ಹಿಸ್ಟರಿ/i.test(raw)) {
      navigate('/history');
      const reply = currentLang === 'kn'
        ? "ನಿಮ್ಮ ಹಿಂದಿನ ಎಲ್ಲಾ ಉಳಿಸಿದ ವರದಿಗಳನ್ನು ಇಲ್ಲಿ ತೋರಿಸುತ್ತಿದ್ದೇನೆ."
        : "Here are your saved past farm analysis reports!";
      setAiResponse(reply);
      speak(reply, currentLang);
      return;
    }

    if (/profile|account|farmer|settings|ಪ್ರೊಫೈಲ್|ಖಾತೆ|ವಿವರ|ಅಕೌಂಟ್/i.test(raw)) {
      navigate('/profile');
      const reply = currentLang === 'kn'
        ? "ನಿಮ್ಮ ರೈತ ಪ್ರೊಫೈಲ್ ಮತ್ತು ಜಮೀನಿನ ವಿವರಗಳನ್ನು ತೆರೆಯುತ್ತಿದ್ದೇನೆ."
        : "Opening your Farmer Profile settings.";
      setAiResponse(reply);
      speak(reply, currentLang);
      return;
    }

    if (/module|services|menu|ಮಾಡ್ಯೂಲ್|ಸೇವೆಗಳು|ಮೆನು/i.test(raw)) {
      navigate('/modules');
      const reply = currentLang === 'kn' ? "ಮುಖ್ಯ ಸೇವೆಗಳ ಆಯ್ಕೆ ಪುಟಕ್ಕೆ ಕರೆದೊಯ್ಯುತ್ತಿದ್ದೇನೆ." : "Taking you back to AgriSense Services.";
      setAiResponse(reply);
      speak(reply, currentLang);
      return;
    }

    if (/login|sign\s*in|enter|ಲಾಗಿನ್|ಸೈನ್\s*ಇನ್/i.test(raw)) {
      navigate('/login');
      const reply = currentLang === 'kn' ? "ಲಾಗಿನ್ ಪುಟ ತೆರೆಯುತ್ತಿದ್ದೇನೆ." : "Opening the login page for you.";
      setAiResponse(reply);
      speak(reply, currentLang);
      return;
    }

    if (/register|sign\s*up|create\s*account|new\s*user|ನೋಂದಣಿ|ರಿಜಿಸ್ಟರ್|ಹೊಸ\s*ಖಾತೆ/i.test(raw)) {
      navigate('/register');
      const reply = currentLang === 'kn' ? "ಹೊಸ ರೈತ ಖಾತೆ ನೋಂದಣಿ ಪುಟ ತೆರೆಯುತ್ತಿದ್ದೇನೆ." : "Opening Farmer Registration.";
      setAiResponse(reply);
      speak(reply, currentLang);
      return;
    }

    if (/logout|sign\s*out|exit|ಲಾಗ್\s*ಔಟ್|ಹೊರಬನ್ನಿ|ನಿರ್ಗಮಿಸು/i.test(raw)) {
      conversationActiveRef.current = false;
      pauseActiveRecognition();
      logoutUser();
      navigate('/login');
      const reply = currentLang === 'kn' ? "ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಸುರಕ್ಷಿತವಾಗಿ ಹೊರಬಂದಿದ್ದೀರಿ. ಮತ್ತೆ ಸಿಗೋಣ!" : "You've been safely logged out. See you again soon!";
      setAiResponse(reply);
      speak(reply, currentLang, () => {
        setIsOpen(false);
        isOpenRef.current = false;
      });
      return;
    }

    // Warm Human Fallback
    const fallbackReply = currentLang === 'kn'
      ? `ನೀವು ಹೇಳಿದ '${cmdText}' ಕೇಳಿಸಿಕೊಂಡೆ. ನೀವು ಬೆಳೆ ಶಿಫಾರಸು, ಮಣ್ಣಿನ ವರದಿ, ರೋಗ ತಪಾಸಣೆ, ಹವಾಮಾನ ಅಥವಾ ಮಾರುಕಟ್ಟೆ ದರ ಬಗ್ಗೆ ಕೇಳಬಹುದು. ನಿಮಗೆ ಯಾವುದು ಬೇಕು ಹೇಳಿ?`
      : `I heard you say '${cmdText}'. I'd love to help — you can ask me to check crops, soil report, leaf disease, weather, or mandi prices!`;
    setAiResponse(fallbackReply);
    speak(fallbackReply, currentLang);
  };

  const handleTextSubmit = (e) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    setTranscript(textInput);
    handleHumanVoiceCommand(textInput);
    setTextInput('');
  };

  const handleFloatingButtonClick = () => {
    if (!isOpen) {
      setIsOpen(true);
      isOpenRef.current = true;
      conversationActiveRef.current = true;
      const greeting = getWarmGreeting(lang);
      setAiResponse(greeting);
      speak(greeting, lang);
    } else {
      conversationActiveRef.current = false;
      stopSpeaking();
      pauseActiveRecognition();
      setIsOpen(false);
      isOpenRef.current = false;
    }
  };

  return (
    <>
      {/* FLOATING ACTION BUTTON (ALWAYS VISIBLE BOTTOM-RIGHT) */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col sm:flex-row items-end sm:items-center gap-2">
        {wakeWordEnabled && !isOpen && (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/90 text-farm-300 text-[11px] font-bold border border-slate-700 shadow-lg backdrop-blur-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            <span>{lang === 'kn' ? 'ಹೇಳಿ: "Hi Agri" ಅಥವಾ "ಹಾಯ್ ಅಗ್ರಿ"' : 'Say: "Hi Agri" to open'}</span>
          </div>
        )}

        {isSpeaking && (
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 text-white text-xs font-bold shadow-xl border border-slate-700 animate-pulse">
            <Radio className="w-3.5 h-3.5 text-farm-400 animate-spin" />
            <span>{lang === 'kn' ? 'ಅಗ್ರಿ ಏಜೆಂಟ್ ಮಾತನಾಡುತ್ತಿದೆ...' : 'Agri Agent Speaking...'}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleFloatingButtonClick}
          className={`relative p-4 rounded-full shadow-2xl transition-all duration-300 flex items-center justify-center ${
            isListening
              ? 'bg-red-500 text-white ring-4 ring-red-400/50 scale-110'
              : 'bg-gradient-to-r from-farm-600 to-emerald-600 hover:from-farm-500 hover:to-emerald-500 text-white hover:scale-105'
          }`}
          title={lang === 'kn' ? 'ಅಗ್ರಿ ಏಜೆಂಟ್ (ಹೇಳಿ: Hi Agri)' : 'Agri Agent (Say: Hi Agri)'}
        >
          {isListening && (
            <span className="absolute inset-0 rounded-full bg-red-400 animate-ping opacity-75"></span>
          )}
          <Mic className="w-6 h-6 relative z-10" />
        </button>
      </div>

      {/* POPUP VOICE ASSISTANT DRAWER */}
      {isOpen && (
        <div className="fixed bottom-24 right-4 sm:right-6 z-50 w-[92vw] sm:w-[430px] bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col transition-all">
          
          {/* Header */}
          <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-farm-950 p-4 text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-farm-600 flex items-center justify-center shadow-md">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold tracking-tight">
                  {lang === 'kn' ? 'Agri Agent (ಅಗ್ರಿ ಏಜೆಂಟ್)' : 'Agri Agent Voice Assistant'}
                </h3>
                <span className="text-[10px] text-farm-300 font-bold uppercase tracking-wider block">
                  {lang === 'kn' ? 'ನಿರಂತರ ಕನ್ನಡ & ಇಂಗ್ಲಿಷ್ ಸಂವಾದ' : 'Hands-Free Natural Voice (EN & KN)'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  const newLang = lang === 'kn' ? 'en' : 'kn';
                  setLanguage(newLang);
                  const msg = newLang === 'kn'
                    ? "ಖಂಡಿತ! ನಾನು ಈಗ ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡುತ್ತಿದ್ದೇನೆ."
                    : "Sure! Switched to English.";
                  setAiResponse(msg);
                  speak(msg, newLang);
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-farm-400 border border-slate-700 flex items-center gap-1 transition-colors"
                title="Toggle Language"
              >
                <Globe className="w-3 h-3" />
                <span>{lang === 'kn' ? 'ಕನ್ನಡ' : 'English'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!isMuted) stopSpeaking();
                  setIsMuted(!isMuted);
                }}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                title={isMuted ? "Unmute Voice" : "Mute Voice"}
              >
                {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
              </button>

              <button
                type="button"
                onClick={() => {
                  conversationActiveRef.current = false;
                  stopSpeaking();
                  pauseActiveRecognition();
                  setIsOpen(false);
                  isOpenRef.current = false;
                }}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="p-4 space-y-4 max-h-[390px] overflow-y-auto custom-scrollbar bg-slate-50">
            
            {/* Live Audio Card */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm text-center relative overflow-hidden">
              <div className="flex justify-center mb-3">
                <button
                  type="button"
                  onClick={toggleListening}
                  className={`w-16 h-16 rounded-full flex items-center justify-center transition-all ${
                    isListening
                      ? 'bg-red-500 text-white shadow-lg shadow-red-500/40 ring-4 ring-red-200 animate-pulse'
                      : 'bg-farm-100 text-farm-700 hover:bg-farm-200 shadow-inner'
                  }`}
                >
                  {isListening ? <Mic className="w-8 h-8" /> : <MicOff className="w-7 h-7" />}
                </button>
              </div>

              <p className="text-xs font-bold text-slate-800">
                {isSpeaking
                  ? (lang === 'kn' ? '🔊 ಅಗ್ರಿ ಏಜೆಂಟ್ ಉತ್ತರಿಸುತ್ತಿದೆ...' : '🔊 Agri Agent is speaking...')
                  : isListening
                  ? (lang === 'kn' ? '🎙️ ಆಲಿಸುತ್ತಿದ್ದೇನೆ... ಸಹಜವಾಗಿ ಮಾತನಾಡಿ (ಮುಚ್ಚಲು "Close Mic" ಎನ್ನಿ)' : '🎙️ Mic ON... Speak naturally (Say "Close mic" when done)')
                  : (lang === 'kn' ? 'ಮಾತನಾಡಲು ಮೈಕ್ ಒತ್ತಿ (ಅಥವಾ "Hi Agri" ಎನ್ನಿ)' : 'Tap mic to talk continuously')}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {lang === 'kn' ? 'ಪ್ರತಿ ಉತ್ತರದ ನಂತರ ಮೈಕ್ ತಾನಾಗಿಯೇ ಮತ್ತೆ ಆನ್ ಆಗುತ್ತದೆ' : 'Mic stays ready after each reply until you say "Close mic"'}
              </p>

              {transcript && (
                <div className="mt-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-left">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    {lang === 'kn' ? 'ನೀವು ಹೇಳಿದ್ದು:' : 'You said:'}
                  </span>
                  <p className="text-xs font-semibold text-slate-800 mt-0.5 italic">
                    "{transcript}"
                  </p>
                </div>
              )}
            </div>

            {/* AI Response Bubble */}
            {aiResponse && (
              <div className="p-3.5 rounded-2xl bg-farm-50 border border-farm-200 text-farm-900 text-xs sm:text-sm font-medium leading-relaxed flex items-start gap-2.5 shadow-sm">
                <Smile className="w-4 h-4 text-farm-600 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <span className="text-[10px] font-bold text-farm-700 uppercase tracking-wider block mb-0.5">
                    {lang === 'kn' ? 'ಅಗ್ರಿ ಏಜೆಂಟ್:' : 'Agri Agent:'}
                  </span>
                  <p>{aiResponse}</p>
                </div>
                {!isMuted && (
                  <button
                    type="button"
                    onClick={() => speak(aiResponse, lang)}
                    className="p-1 rounded-lg bg-farm-100 hover:bg-farm-200 text-farm-700 shrink-0"
                    title="Replay Voice"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}

            {/* Quick Suggested Natural Commands */}
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2 flex items-center gap-1">
                <HelpCircle className="w-3 h-3 text-farm-600" />
                <span>{lang === 'kn' ? 'ಸಹಜವಾಗಿ ಹೀಗೆ ಮಾತನಾಡಿ:' : 'Try saying naturally:'}</span>
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  lang === 'kn' ? 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ತೋರಿಸು' : 'Show dashboard',
                  lang === 'kn' ? 'ಯಾವ ಬೆಳೆ ಬೆಳಿಬೇಕು?' : 'What crop should I grow?',
                  lang === 'kn' ? 'ಎಲೆ ರೋಗ ನೋಡಬೇಕು' : 'Check leaf disease',
                  lang === 'kn' ? 'ಇವತ್ತು ಮಳೆ ಬರುತ್ತಾ?' : 'Weather forecast',
                  lang === 'kn' ? 'ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ರೇಟ್ ಎಷ್ಟಿದೆ?' : 'Mandi prices',
                  lang === 'kn' ? 'ಮಂಡ್ಯ ಜಿಲ್ಲೆ' : 'Mandya district',
                  lang === 'kn' ? 'ಕನ್ನಡ ಮಾತಾಡು' : 'Talk in Kannada',
                  lang === 'kn' ? 'ಮೈಕ್ ಬಂದ್ ಮಾಡು' : 'Close mic'
                ].map((sug, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setTranscript(sug);
                      handleHumanVoiceCommand(sug);
                    }}
                    className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:border-farm-400 hover:bg-farm-50 text-slate-700 transition-all text-left"
                  >
                    {sug}
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Typed Command Bar */}
          <form onSubmit={handleTextSubmit} className="p-3 bg-white border-t border-slate-200 flex items-center gap-2">
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder={lang === 'kn' ? 'ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಮಾತನಾಡಿ...' : 'Type or speak naturally...'}
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-farm-500/50"
            />
            <button
              type="submit"
              disabled={!textInput.trim()}
              className={`p-2 rounded-xl transition-all ${
                textInput.trim()
                  ? 'bg-farm-600 hover:bg-farm-700 text-white shadow-md'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

        </div>
      )}
    </>
  );
};
