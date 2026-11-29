import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  Mic, MicOff, Volume2, VolumeX, Sparkles, X, Send,
  Globe, HelpCircle, Radio, Smile, Waves, CheckCircle2
} from 'lucide-react';

// Kannada numeral to standard digit converter
const KANNADA_DIGIT_MAP = {
  '೦': '0', '೧': '1', '೨': '2', '೩': '3', '೪': '4',
  '೫': '5', '೬': '6', '೭': '7', '೮': '8', '೯': '9'
};

// Kannada and English spoken number words mapping
const SPOKEN_NUMBER_WORDS = {
  // Kannada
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

  // English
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

// Normalize Kannada numerals & words to digits
const extractNumberFromSpokenText = (text) => {
  if (!text) return null;
  let clean = text.toLowerCase();

  for (const [k, d] of Object.entries(KANNADA_DIGIT_MAP)) {
    clean = clean.replaceAll(k, d);
  }

  clean = clean.replace(/\s*(point|ಪಾಯಿಂಟ್)\s*/gi, '.');

  // Direct Regex match for numbers (e.g. "90", "6.5", "120")
  const directMatch = clean.match(/(\d+(\.\d+)?)/);
  if (directMatch) {
    return Number(directMatch[0]);
  }

  // Spoken word numbers
  for (const [word, val] of Object.entries(SPOKEN_NUMBER_WORDS)) {
    if (clean.includes(word)) {
      return val;
    }
  }

  return null;
};

// All 31 Karnataka Districts with regional slang variants
const KARNATAKA_DISTRICTS = [
  { name: 'Dharwad', regex: /dharwad|dharwada|ಧಾರವಾಡ/i },
  { name: 'Chikkaballapura', regex: /chikkaballapur|chikkaballapura|chikballapur|ಚಿಕ್ಕಬಳ್ಳಾಪುರ/i },
  { name: 'Bengaluru Urban', regex: /bangalore|bengaluru urban|bengaluru|ಬೆಂಗಳೂರು ನಗರ|ಬೆಂಗಳೂರು/i },
  { name: 'Bengaluru Rural', regex: /bengaluru rural|ಬೆಂಗಳೂರು ಗ್ರಾಮಾಂತರ/i },
  { name: 'Belagavi', regex: /belagavi|belgaum|ಬೆಳಗಾವಿ/i },
  { name: 'Mandya', regex: /mandya|ಮಂಡ್ಯ/i },
  { name: 'Mysuru', regex: /mysore|mysuru|ಮೈಸೂರು/i },
  { name: 'Udupi', regex: /udupi|ಉಡುಪಿ/i },
  { name: 'Kolar', regex: /kolar|ಕೋಲಾರ/i },
  { name: 'Tumakuru', regex: /tumkur|tumakuru|ತುಮಕೂರು/i },
  { name: 'Shivamogga', regex: /shimoga|shivamogga|ಶಿವಮೊಗ್ಗ/i },
  { name: 'Kalaburagi', regex: /gulbarga|kalaburagi|ಕಲಬುರಗಿ/i },
  { name: 'Davanagere', regex: /davangere|davanagere|ದಾವಣಗೆರೆ/i },
  { name: 'Chitradurga', regex: /chitradurga|ಚಿತ್ರದುರ್ಗ/i },
  { name: 'Hassan', regex: /hassan|ಹಾಸನ/i },
  { name: 'Ballari', regex: /bellary|ballari|ಬಳ್ಳಾರಿ/i },
  { name: 'Vijayapura', regex: /bijapur|vijayapura|ವಿಜಯಪುರ/i },
  { name: 'Bagalkot', regex: /bagalkot|ಬಾಗಲಕೋಟೆ/i },
  { name: 'Raichur', regex: /raichur|ರಾಯಚೂರು/i },
  { name: 'Koppal', regex: /koppal|ಕೊಪ್ಪಳ/i },
  { name: 'Gadag', regex: /gadag|ಗದಗ/i },
  { name: 'Haveri', regex: /haveri|ಹಾವೇರಿ/i },
  { name: 'Uttara Kannada', regex: /karwar|uttara kannada|ಉತ್ತರ ಕನ್ನಡ/i },
  { name: 'Dakshina Kannada', regex: /mangalore|mangaluru|dakshina kannada|ದಕ್ಷಿಣ ಕನ್ನಡ/i },
  { name: 'Kodagu', regex: /coorg|kodagu|ಕೊಡಗು/i },
  { name: 'Chamarajanagar', regex: /chamarajanagar|ಚಾಮರಾಜನಗರ/i },
  { name: 'Ramanagara', regex: /ramanagara|ರಾಮನಗರ/i },
  { name: 'Chikkamagaluru', regex: /chikmagalur|chikkamagaluru|ಚಿಕ್ಕಮಗಳೂರು/i },
  { name: 'Yadgir', regex: /yadgir|ಯಾದಗಿರಿ/i },
  { name: 'Bidar', regex: /bidar|ಬೀದರ್/i },
  { name: 'Vijayanagara', regex: /hospet|vijayanagara|ವಿಜಯನಗರ/i }
];

// React Synthetic Event Dispatcher for controlled inputs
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

export const VoiceAssistantWidget = () => {
  const navigate = useNavigate();
  const { lang, setLanguage, t } = useLanguage();
  const { user, logoutUser } = useAuth();

  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [wakeWordEnabled, setWakeWordEnabled] = useState(true);
  const [transcript, setTranscript] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [textInput, setTextInput] = useState('');
  const [speechSupported, setSpeechSupported] = useState(true);

  const recognitionRef = useRef(null);
  const wakeWordRecognitionRef = useRef(null);
  const audioPlayerRef = useRef(null);
  const synthRef = useRef(null);

  // Initialize Speech Synthesis
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis;
    }
  }, []);

  // Stop any ongoing speech playback
  const stopSpeaking = () => {
    if (audioPlayerRef.current) {
      try {
        audioPlayerRef.current.pause();
        audioPlayerRef.current.currentTime = 0;
      } catch (e) {}
    }
    if (synthRef.current) {
      try {
        synthRef.current.cancel();
      } catch (e) {}
    }
    setIsSpeaking(false);
  };

  // HIGH-QUALITY NATIVE KANNADA & ENGLISH VOICE SYNTHESIZER
  const speak = (text, language = lang) => {
    if (isMuted) return;
    stopSpeaking();

    const cleanText = text.replace(/[*_#`~[\]]/g, '').trim();
    if (!cleanText) return;

    // 1. Natural Native Kannada Speech via Fluent Audio Stream
    if (language === 'kn') {
      try {
        const audioUrl = `https://translate.google.com/translate_tts?ie=UTF-8&tl=kn&client=tw-ob&q=${encodeURIComponent(cleanText)}`;
        const audio = new Audio(audioUrl);
        audioPlayerRef.current = audio;

        audio.onplay = () => setIsSpeaking(true);
        audio.onended = () => setIsSpeaking(false);
        audio.onerror = () => {
          // If network audio fails, fallback to local Web Speech API
          fallbackBrowserTTS(cleanText, 'kn');
        };

        audio.play().catch(() => {
          fallbackBrowserTTS(cleanText, 'kn');
        });
        return;
      } catch (err) {
        fallbackBrowserTTS(cleanText, 'kn');
        return;
      }
    }

    // 2. English Speech using Browser Web Speech Synthesis
    fallbackBrowserTTS(cleanText, 'en');
  };

  const fallbackBrowserTTS = (text, language) => {
    if (!synthRef.current) return;

    try {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === 'kn' ? 'kn-IN' : 'en-IN';
      utterance.rate = 0.95;
      utterance.pitch = 1.05;

      const voices = synthRef.current.getVoices() || [];
      if (language === 'kn') {
        const knVoice = voices.find(v => v.lang.startsWith('kn') || v.name.toLowerCase().includes('kannada'));
        if (knVoice) utterance.voice = knVoice;
      } else {
        const enVoice = voices.find(v => v.lang === 'en-IN') || voices.find(v => v.lang.startsWith('en'));
        if (enVoice) utterance.voice = enVoice;
      }

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      synthRef.current.speak(utterance);
    } catch (err) {
      console.warn('[Fallback Browser TTS Error]', err);
      setIsSpeaking(false);
    }
  };

  // CHECK FOR WAKE WORD: "Hi Agri", "Hey Agri", "ಹಾಯ್ ಅಗ್ರಿ", "ಹೇ ಅಗ್ರಿ", "ಅಗ್ರಿ"
  const isWakeWordSpoken = (text) => {
    const raw = text.toLowerCase().trim();
    return (
      /^(hi|hey|hello|ok)\s*(agri|agrisense)\b/i.test(raw) ||
      /ಹಾಯ್\s*ಅಗ್ರಿ|ಹೇ\s*ಅಗ್ರಿ|ಅಗ್ರಿ\s*ಹೇಳು|ಹಲೋ\s*ಅಗ್ರಿ|ಅಗ್ರಿ/i.test(raw)
    );
  };

  // WAKE WORD BACKGROUND LISTENER (Runs in background so you can say "Hi Agri" anytime)
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition || !wakeWordEnabled) return;

    let wakeRecognition = null;
    let isDestroyed = false;

    const startWakeWordListener = () => {
      if (isDestroyed || isOpen || isListening) return;

      try {
        wakeRecognition = new SpeechRecognition();
        wakeRecognition.continuous = true;
        wakeRecognition.interimResults = false;
        wakeRecognition.lang = lang === 'kn' ? 'kn-IN' : 'en-IN';

        wakeRecognition.onresult = (event) => {
          const lastIdx = event.results.length - 1;
          const heard = event.results[lastIdx][0].transcript.trim();

          if (isWakeWordSpoken(heard)) {
            // "Hi Agri" detected! Open assistant and reply warmly
            try { wakeRecognition.stop(); } catch (e) {}
            setIsOpen(true);
            setTranscript(heard);

            // Strip the wake word prefix and check if there was a command attached
            const strippedCmd = heard
              .replace(/^(hi|hey|hello|ok)\s*(agri|agrisense)\b/i, '')
              .replace(/ಹಾಯ್\s*ಅಗ್ರಿ|ಹೇ\s*ಅಗ್ರಿ|ಅಗ್ರಿ\s*ಹೇಳು|ಹಲೋ\s*ಅಗ್ರಿ|ಅಗ್ರಿ/gi, '')
              .trim();

            if (strippedCmd.length > 2) {
              handleHumanVoiceCommand(strippedCmd);
            } else {
              const greeting = lang === 'kn'
                ? "ಹಲೋ! ಹೇಳಿ, ನಾನು ನಿಮ್ಮ ಅಗ್ರಿಸೆನ್ಸ್ ಸಹಾಯಕ. ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?"
                : "Hello! Yes, I'm listening. How can I help you today?";
              setAiResponse(greeting);
              speak(greeting);
              // Start active listening for the user's next command
              setTimeout(() => {
                toggleListening();
              }, 1200);
            }
          }
        };

        wakeRecognition.onend = () => {
          // Restart background wake word listener if assistant is closed
          if (!isDestroyed && !isOpen && wakeWordEnabled) {
            setTimeout(startWakeWordListener, 500);
          }
        };

        wakeRecognition.onerror = (e) => {
          if (!isDestroyed && !isOpen && wakeWordEnabled) {
            setTimeout(startWakeWordListener, 1000);
          }
        };

        wakeRecognition.start();
        wakeWordRecognitionRef.current = wakeRecognition;
      } catch (err) {
        // Ambient background mic init
      }
    };

    if (!isOpen) {
      startWakeWordListener();
    }

    return () => {
      isDestroyed = true;
      if (wakeWordRecognitionRef.current) {
        try { wakeWordRecognitionRef.current.abort(); } catch (e) {}
      }
    };
  }, [isOpen, wakeWordEnabled, lang]);

  // ACTIVE INTERACTION SPEECH RECOGNITION
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechSupported(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = lang === 'kn' ? 'kn-IN' : 'en-IN';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event) => {
        const spoken = event.results[0][0].transcript;
        setTranscript(spoken);
        handleHumanVoiceCommand(spoken);
      };

      recognition.onerror = (event) => {
        console.warn('[Speech Recognition Error]', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    } catch (err) {
      setSpeechSupported(false);
    }

    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch (e) {}
      }
      stopSpeaking();
    };
  }, [lang]);

  // Toggle Active Listening
  const toggleListening = () => {
    stopSpeaking();
    if (isListening) {
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch (e) {}
      }
      setIsListening(false);
    } else {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.lang = lang === 'kn' ? 'kn-IN' : 'en-IN';
          recognitionRef.current.start();
        } catch (err) {
          console.warn('[Start listening failed]', err);
        }
      }
    }
  };

  // COMPREHENSIVE HUMAN INTENT ENGINE: HANDLES ALL REGIONAL KANNADA SLANGS & ENGLISH
  const handleHumanVoiceCommand = (cmdText) => {
    if (!cmdText) return;

    // Check if user said "Hi Agri" while assistant is already open
    let raw = cmdText.trim().toLowerCase();
    raw = raw
      .replace(/^(hi|hey|hello|ok)\s*(agri|agrisense)\b/i, '')
      .replace(/ಹಾಯ್\s*ಅಗ್ರಿ|ಹೇ\s*ಅಗ್ರಿ|ಅಗ್ರಿ\s*ಹೇಳು|ಹಲೋ\s*ಅಗ್ರಿ|ಅಗ್ರಿ/gi, '')
      .trim();

    if (!raw) {
      const reply = lang === 'kn'
        ? "ಹಲೋ! ಹೇಳಿ, ನಿಮಗೆ ಯಾವ ಮಾಹಿತಿ ಬೇಕು? ಬೆಳೆ, ರೋಗ, ಹವಾಮಾನ, ಅಥವಾ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ನೋಡಬೇಕಾ?"
        : "Yes, I am here! What would you like to do? View crops, check disease, or open dashboard?";
      setAiResponse(reply);
      speak(reply);
      return;
    }

    // 1. GREETINGS & CASUAL CONVERSATION (HUMAN TOUCH)
    if (/^(hi|hello|hey|namaste|namaskara|good\s+morning|good\s+evening)\b/i.test(raw) ||
        /ಹಲೋ|ನಮಸ್ಕಾರ|ನಮಸ್ತೆ|ಹಾಯ್|ಶುಭೋದಯ|ಹೇಗಿದ್ದೀರಾ|ಹೇಗಿದ್ದಿ|ಆರಾಮಿದ್ದೀರಾ|ಆರಾಮಾ|ಏನ್\s*ಸಮಾಚಾರ/i.test(raw)) {
      const reply = lang === 'kn'
        ? "ನಮಸ್ಕಾರ ರೈತ ಮಿತ್ರರೇ! ನಾನು ಆರಾಮಾಗಿದ್ದೇನೆ. ನಿಮ್ಮ ಕೃಷಿಗೆ ನಾನು ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ? ಬೆಳೆ, ಮಣ್ಣು, ರೋಗ, ಅಥವಾ ಮಾರುಕಟ್ಟೆ ದರ ನೋಡಬೇಕೆ?"
        : "Hello farmer friend! I'm doing great. How can I assist your farm today? Check crops, soil, disease, or market prices?";
      setAiResponse(reply);
      speak(reply);
      return;
    }

    if (/how\s+are\s+you|who\s+are\s+you|help\s+me|what\s+can\s+you\s+do/i.test(raw) ||
        /ನೀನು\s+ಯಾರು|ಸಹಾಯ|ಏನ್\s+ಮಾಡ್ತೀಯ|ಏನು\s+ಮಾಡಬಲ್ಲೆ|ಹೆಲ್ಪ್/i.test(raw)) {
      const reply = lang === 'kn'
        ? "ನಾನು ನಿಮ್ಮ ಅಗ್ರಿಸೆನ್ಸ್ ಕೃಷಿ ಧ್ವನಿ ಸಹಾಯಕ. ನೀವು ಯಾವುದೇ ಕನ್ನಡ ಶೈಲಿಯಲ್ಲಿ 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ತೋರಿಸು', 'ಯಾವ ಬೆಳೆ ಬೆಳಿಬೇಕು', 'ರೋಗ ನೋಡಬೇಕು', ಅಥವಾ 'ಸಾರಜನಕ 90 ಹಾಕು' ಎಂದು ಆಜ್ಞಾಪಿಸಬಹುದು!"
        : "I am your AgriSense AI companion! You can speak naturally like 'Show my dashboard', 'What crop should I grow', 'Check plant disease', or 'Set nitrogen to 90'.";
      setAiResponse(reply);
      speak(reply);
      return;
    }

    if (/thank\s*you|thanks|great|good\s*job/i.test(raw) || /ಧನ್ಯವಾದ|ತುಂಬಾ\s+ಒಳ್ಳೆಯದು|ಥ್ಯಾಂಕ್ಸ್/i.test(raw)) {
      const reply = lang === 'kn'
        ? "ತುಂಬಾ ಸಂತೋಷ! ನಿಮ್ಮ ಕೃಷಿ ಸಮೃದ್ಧವಾಗಿರಲಿ. ಬೇರೇನಾದರೂ ಸಹಾಯ ಬೇಕಿದ್ದಲ್ಲಿ ತಿಳಿಸಿ!"
        : "You're very welcome! Always happy to assist. Let me know if you need anything else!";
      setAiResponse(reply);
      speak(reply);
      return;
    }

    // 2. LANGUAGE SWITCHING ("Talk in Kannada", "ಕನ್ನಡ ಮಾತಾಡು", "Switch to English")
    if (/kannada|ಕನ್ನಡ/i.test(raw)) {
      setLanguage('kn');
      const reply = "ಖಂಡಿತ, ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಲಾಗಿದೆ! ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?";
      setAiResponse(reply);
      speak(reply, 'kn');
      return;
    }

    if (/english|ಇಂಗ್ಲಿಷ್/i.test(raw)) {
      setLanguage('en');
      const reply = "Sure, switched to English! How can I assist you with your farming today?";
      setAiResponse(reply);
      speak(reply, 'en');
      return;
    }

    // 3. FORM FILLING WITH NUMBERS (HANDLES KANNADA SLANGS: "ನೈಟ್ರೋಜನ್ 90 ಹಾಕು", "ಸಾರಜನಕ ತೊಂಬತ್ತು")
    // Nitrogen (N)
    if (/nitrogen|nitragen|urea|ಸಾರಜನಕ|ನೈಟ್ರೋಜನ್|ಯೂರಿಯಾ|\bn\b/i.test(raw)) {
      const num = extractNumberFromSpokenText(raw);
      if (num !== null) {
        const input = document.querySelector('input[name="N"]') || document.querySelector('input[name="nitrogen"]') || document.querySelector('#nitrogen');
        if (input) {
          setNativeInputValue(input, num);
          const reply = lang === 'kn' ? `ಖಂಡಿತ, ಸಾರಜನಕವನ್ನು ${num} kg/ha ಎಂದು ನಮೂದಿಸಿದ್ದೇನೆ!` : `Got it! Set Nitrogen to ${num} kg/ha.`;
          setAiResponse(reply);
          speak(reply);
          return;
        }
      }
    }

    // Phosphorus (P)
    if (/phosphorus|phosporus|dap|ರಂಜಕ|ಫಾಸ್ಫರಸ್|\bp\b/i.test(raw)) {
      const num = extractNumberFromSpokenText(raw);
      if (num !== null) {
        const input = document.querySelector('input[name="P"]') || document.querySelector('input[name="phosphorus"]') || document.querySelector('#phosphorus');
        if (input) {
          setNativeInputValue(input, num);
          const reply = lang === 'kn' ? `ಖಂಡಿತ, ರಂಜಕವನ್ನು ${num} kg/ha ಎಂದು ನಮೂದಿಸಿದ್ದೇನೆ!` : `Done! Set Phosphorus to ${num} kg/ha.`;
          setAiResponse(reply);
          speak(reply);
          return;
        }
      }
    }

    // Potassium (K)
    if (/potassium|potash|ಪೊಟ್ಯಾಷಿಯಂ|ಪೊಟ್ಯಾಶ್|\bk\b/i.test(raw)) {
      const num = extractNumberFromSpokenText(raw);
      if (num !== null) {
        const input = document.querySelector('input[name="K"]') || document.querySelector('input[name="potassium"]') || document.querySelector('#potassium');
        if (input) {
          setNativeInputValue(input, num);
          const reply = lang === 'kn' ? `ಖಂಡಿತ, ಪೊಟ್ಯಾಷಿಯಂ ಅನ್ನು ${num} kg/ha ಎಂದು ನಮೂದಿಸಿದ್ದೇನೆ!` : `Done! Set Potassium to ${num} kg/ha.`;
          setAiResponse(reply);
          speak(reply);
          return;
        }
      }
    }

    // Soil pH
    if (/ph|soil\s+ph|ಪಿಎಚ್|ಪಿ\s*ಎಚ್/i.test(raw)) {
      const num = extractNumberFromSpokenText(raw);
      if (num !== null) {
        const input = document.querySelector('input[name="ph"]') || document.querySelector('#ph');
        if (input) {
          setNativeInputValue(input, num);
          const reply = lang === 'kn' ? `ಮಣ್ಣಿನ pH ಮೌಲ್ಯವನ್ನು ${num} ಎಂದು ನಮೂದಿಸಲಾಗಿದೆ!` : `Set Soil pH to ${num}.`;
          setAiResponse(reply);
          speak(reply);
          return;
        }
      }
    }

    // Rainfall
    if (/rain|rainfall|precipitation|ಮಳೆ|ಮಳೆಯ/i.test(raw)) {
      const num = extractNumberFromSpokenText(raw);
      if (num !== null) {
        const input = document.querySelector('input[name="rainfall"]');
        if (input) {
          setNativeInputValue(input, num);
          const reply = lang === 'kn' ? `ಮಳೆಯ ಪ್ರಮಾಣವನ್ನು ${num} mm ಎಂದು ನಮೂದಿಸಲಾಗಿದೆ!` : `Set Rainfall to ${num} mm.`;
          setAiResponse(reply);
          speak(reply);
          return;
        }
      }
    }

    // Temperature
    if (/temp|temperature|heat|hot|ತಾಪಮಾನ|ಬಿಸಿಲು|ಸೆಲ್ಸಿಯಸ್/i.test(raw)) {
      const num = extractNumberFromSpokenText(raw);
      if (num !== null) {
        const input = document.querySelector('input[name="temperature"]');
        if (input) {
          setNativeInputValue(input, num);
          const reply = lang === 'kn' ? `ತಾಪಮಾನವನ್ನು ${num}°C ಎಂದು ನಮೂದಿಸಲಾಗಿದೆ!` : `Set Temperature to ${num}°C.`;
          setAiResponse(reply);
          speak(reply);
          return;
        }
      }
    }

    // District Selector (Any of 31 Karnataka Districts)
    for (const dist of KARNATAKA_DISTRICTS) {
      if (dist.regex.test(raw)) {
        const select = document.querySelector('select[name="district"]') || document.querySelector('select');
        if (select) {
          setNativeInputValue(select, dist.name);
          const reply = lang === 'kn' ? `ಖಂಡಿತ, ${dist.name} ಜಿಲ್ಲೆಯನ್ನು ಆಯ್ಕೆ ಮಾಡಲಾಗಿದೆ!` : `Selected ${dist.name} district for you!`;
          setAiResponse(reply);
          speak(reply);
          return;
        }
      }
    }

    // Email Input
    if (/email|ಇಮೇಲ್/i.test(raw)) {
      const match = raw.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
      if (match) {
        const input = document.querySelector('input[type="email"]') || document.querySelector('input[name="email"]');
        if (input) {
          setNativeInputValue(input, match[0]);
          const reply = lang === 'kn' ? `ಇಮೇಲ್ ವಿಳಾಸವನ್ನು ${match[0]} ಎಂದು ನಮೂದಿಸಲಾಗಿದೆ!` : `Entered email address ${match[0]}.`;
          setAiResponse(reply);
          speak(reply);
          return;
        }
      }
    }

    // Form Submit / Recalculate / Predict Actions (Slangs: "click submit", "ಲೆಕ್ಕ ಹಾಕು", "ರನ್ ಮಾಡು")
    if (/submit|recalculate|predict|calculate|enter|diagnose|search|go|ಸಲ್ಲಿಸು|ಲೆಕ್ಕ|ಲೆಕ್ಕಾಚಾರ|ಮರು\s*ಲೆಕ್ಕಾಚಾರ|ತಪಾಸಣೆ|ಹುಡುಕು|ಕ್ಲಿಕ್/i.test(raw)) {
      const submitBtn = document.querySelector('button[type="submit"]') ||
        Array.from(document.querySelectorAll('button')).find(b =>
          /recalculate|predict|diagnose|submit|ಲೆಕ್ಕಾಚಾರ|ಸಲ್ಲಿಸು/i.test(b.innerText)
        );
      if (submitBtn) {
        submitBtn.click();
        const reply = lang === 'kn' ? "ಖಂಡಿತ, ವಿಶ್ಲೇಷಣೆಯನ್ನು ಈಗಲೇ ಚಾಲನೆ ಮಾಡುತ್ತಿದ್ದೇನೆ!" : "Executing the analysis right now!";
        setAiResponse(reply);
        speak(reply);
        return;
      }
    }

    // 4. NATURAL HUMAN NAVIGATION (UNDERSTANDS ALL KANNADA & ENGLISH SLANGS)

    // A. Dashboard / Home / Overview
    // Slangs: dashboard, dash, ಡ್ಯಾಶ್‌ಬೋರ್ಡ್, ಮುಖಪುಟ, ಮುಖ್ಯ ಪುಟ, ಮೊದಲ ಪುಟ, ಹೋಮ್, ತೋರಿಸು, ತೆಗಿ, ಹೋಗು, ನೋಡ್ಬೇಕು
    if (/dashboard|dash\s*board|dashbord|home|main|overview|ಡ್ಯಾಶ್|ಡ್ಯಾಶ್‌ಬೋರ್ಡ್|ಮುಖಪುಟ|ಮುಖ್ಯ|ಮೊದಲ\s*ಪುಟ|ಹೋಮ್/i.test(raw)) {
      navigate('/dashboard');
      const reply = lang === 'kn' ? "ಖಂಡಿತ, ನಿಮ್ಮ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ತೆರೆಯುತ್ತಿದ್ದೇನೆ!" : "Sure! Taking you to the Dashboard right away.";
      setAiResponse(reply);
      speak(reply);
      return;
    }

    // B. Crop Recommendation / What to grow
    // Slangs: crop, recommend, ಬೆಳೆ, ಬೆಳೆಗಳು, ಯಾವ ಬೆಳೆ, ಏನ್ ಬೆಳಿಬೇಕು, ಬೆಳಿಬೋದು, ಬಿತ್ತನೆ, ಕ್ರಾಪ್, ಫಸಲು, ಬೆಳೆ ಮಾಹಿತಿ, ಬೆಳೆ ಸಲಹೆ
    if (/crop|crops|recommend|planting|sowing|sow|harvest|ಬೆಳೆ|ಬೆಳೆಗಳು|ಯಾವ\s*ಬೆಳೆ|ಏನ್\s*ಬೆಳಿಬೇಕು|ಬೆಳಿಬೋದು|ಬಿತ್ತನೆ|ಕ್ರಾಪ್|ಫಸಲು/i.test(raw)) {
      navigate('/crop');
      const reply = lang === 'kn'
        ? "ಖಂಡಿತ, ನಿಮ್ಮ ಜಮೀನಿಗೆ ಸೂಕ್ತವಾದ ಬೆಳೆ ಶಿಫಾರಸು ಪುಟಕ್ಕೆ ಹೋಗೋಣ!"
        : "Opening Crop Recommendations! Let's see the most suitable crops for your farm.";
      setAiResponse(reply);
      speak(reply);
      return;
    }

    // C. Crop Pest & Disease Detection / Leaf Doctor
    // Slangs: disease, pest, bug, insect, leaf, leaves, fungus, blight, rot, medicine, spray, ರೋಗ, ಕೀಟ, ಹುಳು, ಹುಳ, ಎಲೆ, ಬೇನೆ, ಕಾಯಿಲೆ, ಚುಕ್ಕೆ, ಔಷಧ, ಮದ್ದು, ಸಿಂಪಡಣೆ, ಡಿಸೀಸ್, ಪೆಸ್ಟ್, ಹುಳ ಬಿದ್ದಿದೆ
    if (/disease|pest|bug|insect|leaf|leaves|fungus|blight|infection|medicine|spray|ರೋಗ|ಕೀಟ|ಹುಳು|ಹುಳ|ಎಲೆ|ಬೇನೆ|ಕಾಯಿಲೆ|ಚುಕ್ಕೆ|ಔಷಧ|ಔಷಧಿ|ಮದ್ದು|ಸಿಂಪಡಣೆ|ಡಿಸೀಸ್|ಪೆಸ್ಟ್/i.test(raw)) {
      navigate('/pest-detection');
      const reply = lang === 'kn'
        ? "ಬೆಳೆ ರೋಗ ಮತ್ತು ಕೀಟ ಪತ್ತೆ ಪುಟ ತೆರೆಯುತ್ತಿದ್ದೇನೆ. ರೋಗಪೀಡಿತ ಎಲೆಯ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ರೋಗ ಪತ್ತೆಹಚ್ಚಿ!"
        : "Opening Crop Pest & Disease Diagnostic Suite. Upload your leaf photo for instant pathology diagnosis!";
      setAiResponse(reply);
      speak(reply);
      return;
    }

    // D. Soil Analysis & Lab Report
    // Slangs: soil, dirt, lab, report, fertility, ಮಣ್ಣು, ಮಣ್ಣಿನ, ಮಣ್ಣಿನ ಪರೀಕ್ಷೆ, ವರದಿ, ಟೆಸ್ಟ್, ಲ್ಯಾಬ್, ಸಾಯಿಲ್, ಭೂಮಿ, ಪೋಷಕಾಂಶ
    if (/soil|dirt|lab|report|fertility|ಮಣ್ಣು|ಮಣ್ಣಿನ|ವರದಿ|ಟೆಸ್ಟ್|ಲ್ಯಾಬ್|ಸಾಯಿಲ್|ಭೂಮಿ/i.test(raw)) {
      navigate('/soil');
      const reply = lang === 'kn'
        ? "ಮಣ್ಣಿನ ಪರೀಕ್ಷಾ ವರದಿ ಪುಟ ತೆರೆಯುತ್ತಿದ್ದೇನೆ. ನಿಮ್ಮ ಮಣ್ಣಿನ ಪೋಷಕಾಂಶಗಳನ್ನು ಪರಿಶೀಲಿಸೋಣ!"
        : "Opening Soil Analysis & Lab Report page. Let's inspect your soil parameters!";
      setAiResponse(reply);
      speak(reply);
      return;
    }

    // E. Weather & Rainfall
    // Slangs: weather, rain, cloud, forecast, climate, temperature, hot, cold, ಹವಾಮಾನ, ಮಳೆ, ಬಿಸಿಲು, ಗಾಳಿ, ಮೋಡ, ಮುನ್ಸೂಚನೆ, ವೆದರ್, ಮಳೆ ಬರುತ್ತಾ, ಮಳೆ ಐತಾ
    if (/weather|rain|cloud|forecast|climate|ಹವಾಮಾನ|ಮಳೆ|ಬಿಸಿಲು|ಗಾಳಿ|ಮೋಡ|ಮುನ್ಸೂಚನೆ|ವೆದರ್/i.test(raw)) {
      navigate('/weather');
      const reply = lang === 'kn'
        ? "ಖಂಡಿತ, ಲೈವ್ ಹವಾಮಾನ ಮತ್ತು 7 ದಿನಗಳ ಮಳೆಯ ಮುನ್ಸೂಚನೆ ಇಲ್ಲಿದೆ!"
        : "Opening Real-Time Weather Forecast and local climate advisory!";
      setAiResponse(reply);
      speak(reply);
      return;
    }

    // F. APMC Mandi Market Prices
    // Slangs: market, mandi, price, rate, apmc, bazaar, cost, ಮಾರುಕಟ್ಟೆ, ಮಂಡಿ, ದರ, ಬೆಲೆ, ರೇಟ್, ಎಪಿಎಂಸಿ, ಮಾರ್ಕೆಟ್, ಧಾರಣೆ, ರೇಟ್ ಎಷ್ಟಿದೆ, ಬೆಲೆ ಎಷ್ಟೈತಿ
    if (/market|mandi|price|rate|apmc|bazaar|cost|ಮಾರುಕಟ್ಟೆ|ಮಂಡಿ|ದರ|ಬೆಲೆ|ರೇಟ್|ಎಪಿಎಂಸಿ|ಮಾರ್ಕೆಟ್|ಧಾರಣೆ/i.test(raw)) {
      navigate('/market');
      const reply = lang === 'kn'
        ? "ಎಪಿಎಂಸಿ ಮಾರುಕಟ್ಟೆ ದರಗಳ ಪುಟ ತೆರೆಯುತ್ತಿದ್ದೇನೆ. ಇಂದಿನ ಮಂಡಿ ಬೆಲೆಗಳನ್ನು ನೋಡೋಣ!"
        : "Opening APMC Mandi Market Prices across Karnataka!";
      setAiResponse(reply);
      speak(reply);
      return;
    }

    // G. Profit & Yield Matrix
    // Slangs: profit, yield, income, money, revenue, earnings, returns, cost calculation, ಲಾಭ, ಆದಾಯ, ಇಳುವರಿ, ದುಡ್ಡು, ಹಣ, ಗಳಿಕೆ, ಖರ್ಚು, ಕಮಾಯಿ, ಪ್ರಾಫಿಟ್, ಎಷ್ಟು ಲಾಭ ಸಿಗುತ್ತೆ
    if (/profit|yield|income|money|revenue|earnings|returns|ಲಾಭ|ಆದಾಯ|ಇಳುವರಿ|ದುಡ್ಡು|ಹಣ|ಗಳಿಕೆ|ಖರ್ಚು|ಕಮಾಯಿ|ಪ್ರಾಫಿಟ್/i.test(raw)) {
      navigate('/profit');
      const reply = lang === 'kn'
        ? "ಲಾಭದ ಲೆಕ್ಕಾಚಾರ ಮತ್ತು ನಿರೀಕ್ಷಿತ ಇಳುವರಿ ಪುಟ ತೆರೆಯುತ್ತಿದ್ದೇನೆ!"
        : "Opening Profit & Yield Matrix to calculate your farm revenue and net profit!";
      setAiResponse(reply);
      speak(reply);
      return;
    }

    // H. Precision Irrigation Advisory
    // Slangs: irrigation, water, watering, moisture, pump, drip, sprinkler, ನೀರಾವರಿ, ನೀರು, ತೇವಾಂಶ, ಹಾಯಿಸು, ಡ್ರಿಪ್, ತುಂತುರು, ಇರಿಗೇಷನ್, ನೀರು ಎಷ್ಟು ಬೇಕು
    if (/irrigation|water|moisture|pump|drip|sprinkler|ನೀರಾವರಿ|ನೀರು|ತೇವಾಂಶ|ಹಾಯಿಸು|ಡ್ರಿಪ್|ತುಂತುರು|ಇರಿಗೇಷನ್/i.test(raw)) {
      navigate('/irrigation');
      const reply = lang === 'kn'
        ? "ನೀರಾವರಿ ಸಲಹಾ ಪುಟ ತೆರೆಯುತ್ತಿದ್ದೇನೆ. ಬೆಳೆಗಳಿಗೆ ಬೇಕಾಗುವ ನೀರಿನ ಪ್ರಮಾಣ ನೋಡೋಣ!"
        : "Opening Precision Irrigation Advisory for crop water requirements!";
      setAiResponse(reply);
      speak(reply);
      return;
    }

    // I. History / Past Records
    // Slangs: history, past, record, records, saved, previous, old reports, ಇತಿಹಾಸ, ಹಿಂದಿನ, ದಾಖಲೆ, ಹಿಸ್ಟರಿ, ಹಳೇ ವರದಿ
    if (/history|past|record|saved|previous|ಇತಿಹಾಸ|ಹಿಂದಿನ|ದಾಖಲೆ|ಹಿಸ್ಟರಿ/i.test(raw)) {
      navigate('/history');
      const reply = lang === 'kn'
        ? "ನಿಮ್ಮ ಹಿಂದಿನ ಎಲ್ಲಾ ಉಳಿಸಿದ ವಿಶ್ಲೇಷಣಾ ದಾಖಲೆಗಳು ಇಲ್ಲಿವೆ!"
        : "Opening your saved farm analysis history and decision records!";
      setAiResponse(reply);
      speak(reply);
      return;
    }

    // J. Profile & Farmer Account
    // Slangs: profile, account, my profile, farmer details, settings, ಪ್ರೊಫೈಲ್, ಖಾತೆ, ನನ್ನ ವಿವರ, ಅಕೌಂಟ್, ರೈತರ ಮಾಹಿತಿ
    if (/profile|account|farmer|settings|ಪ್ರೊಫೈಲ್|ಖಾತೆ|ವಿವರ|ಅಕೌಂಟ್/i.test(raw)) {
      navigate('/profile');
      const reply = lang === 'kn'
        ? "ರೈತರ ಪ್ರೊಫೈಲ್ ಮತ್ತು ಜಮೀನಿನ ವಿವರಗಳ ಪುಟ ತೆರೆಯುತ್ತಿದ್ದೇನೆ!"
        : "Opening your Farmer Profile and farm location settings!";
      setAiResponse(reply);
      speak(reply);
      return;
    }

    // K. Module Selection
    // Slangs: module, modules, services, main menu, back, ಮಾಡ್ಯೂಲ್, ಸೇವೆಗಳು, ಮೆನು
    if (/module|services|menu|ಮಾಡ್ಯೂಲ್|ಸೇವೆಗಳು|ಮೆನು/i.test(raw)) {
      navigate('/modules');
      const reply = lang === 'kn'
        ? "AgriSense ಕೃಷಿ ಸೇವೆಗಳ ಮಾಡ್ಯೂಲ್ ಆಯ್ಕೆ ಪುಟ ತೆರೆಯುತ್ತಿದ್ದೇನೆ!"
        : "Opening AgriSense module selection page!";
      setAiResponse(reply);
      speak(reply);
      return;
    }

    // L. Login & Sign in
    if (/login|sign\s*in|enter|ಲಾಗಿನ್|ಸೈನ್\s*ಇನ್/i.test(raw)) {
      navigate('/login');
      const reply = lang === 'kn' ? "ಲಾಗಿನ್ ಪುಟ ತೆರೆಯುತ್ತಿದ್ದೇನೆ!" : "Opening Login Page.";
      setAiResponse(reply);
      speak(reply);
      return;
    }

    // M. Register / Create Account
    if (/register|sign\s*up|create\s*account|new\s*user|ನೋಂದಣಿ|ರಿಜಿಸ್ಟರ್|ಹೊಸ\s*ಖಾತೆ/i.test(raw)) {
      navigate('/register');
      const reply = lang === 'kn' ? "ರೈತರ ನೋಂದಣಿ ಪುಟ ತೆರೆಯುತ್ತಿದ್ದೇನೆ!" : "Opening Farmer Registration page.";
      setAiResponse(reply);
      speak(reply);
      return;
    }

    // N. Logout / Sign out
    if (/logout|sign\s*out|exit|ಲಾಗ್\s*ಔಟ್|ಹೊರಬನ್ನಿ|ನಿರ್ಗಮಿಸು|ಮುಗಿತು/i.test(raw)) {
      logoutUser();
      navigate('/login');
      const reply = lang === 'kn' ? "ಖಾತೆಯಿಂದ ಯಶಸ್ವಿಯಾಗಿ ಹೊರಬರಲಾಗಿದೆ. ಮತ್ತೆ ಸಿಗೋಣ!" : "You have been logged out safely. See you soon!";
      setAiResponse(reply);
      speak(reply);
      return;
    }

    // Friendly Fallback
    const fallbackReply = lang === 'kn'
      ? `ನಾನು '${cmdText}' ಎಂದು ಕೇಳಿಸಿಕೊಂಡೆ. ನೀವು 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ತೋರಿಸು', 'ಯಾವ ಬೆಳೆ ಬೆಳಿಬೇಕು', 'ರೋಗ ನೋಡಬೇಕು', 'ಹವಾಮಾನ', ಅಥವಾ 'ಸಾರಜನಕ 90 ಹಾಕು' ಎಂದು ಸಹಜವಾಗಿ ಹೇಳಬಹುದು.`
      : `I heard '${cmdText}'. You can say 'Show dashboard', 'Check crops', 'Check plant disease', 'Weather forecast', or 'Set Nitrogen to 90'.`;
    setAiResponse(fallbackReply);
    speak(fallbackReply);
  };

  const handleTextSubmit = (e) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    setTranscript(textInput);
    handleHumanVoiceCommand(textInput);
    setTextInput('');
  };

  return (
    <>
      {/* FLOATING ACTION BUTTON (ALWAYS VISIBLE BOTTOM-RIGHT) */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col sm:flex-row items-end sm:items-center gap-2">
        {/* Wake Word indicator pill */}
        {wakeWordEnabled && !isOpen && (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/90 text-farm-300 text-[11px] font-bold border border-slate-700 shadow-lg backdrop-blur-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            <span>{lang === 'kn' ? 'ಹೇಳಿ: "Hi Agri" ಅಥವಾ "ಹಾಯ್ ಅಗ್ರಿ"' : 'Say: "Hi Agri" to open'}</span>
          </div>
        )}

        {/* Active Speech Animation pill when speaking */}
        {isSpeaking && (
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 text-white text-xs font-bold shadow-xl border border-slate-700 animate-pulse">
            <Radio className="w-3.5 h-3.5 text-farm-400 animate-spin" />
            <span>{lang === 'kn' ? 'AI ಮಾತನಾಡುತ್ತಿದೆ...' : 'AI Speaking...'}</span>
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            setIsOpen(!isOpen);
            if (!isOpen) {
              const greeting = lang === 'kn'
                ? "ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ ಅಗ್ರಿಸೆನ್ಸ್ AI ಧ್ವನಿ ಸಹಾಯಕ. ಡ್ಯಾಶ್‌ಬೋರ್ಡ್, ಬೆಳೆ, ರೋಗ, ಅಥವಾ ಹವಾಮಾನ ನೋಡಬೇಕೆ? ತಿಳಿಸಿ!"
                : "Hello! I am your AgriSense Voice Assistant. How can I help with your farming today?";
              setAiResponse(greeting);
              speak(greeting);
            }
          }}
          className={`relative p-4 rounded-full shadow-2xl transition-all duration-300 flex items-center justify-center ${
            isListening
              ? 'bg-red-500 text-white ring-4 ring-red-400/50 scale-110'
              : 'bg-gradient-to-r from-farm-600 to-emerald-600 hover:from-farm-500 hover:to-emerald-500 text-white hover:scale-105'
          }`}
          title={lang === 'kn' ? 'AI ಧ್ವನಿ ಸಹಾಯಕ (ಹೇಳಿ: Hi Agri)' : 'AI Voice Assistant (Say: Hi Agri)'}
        >
          {isListening && (
            <span className="absolute inset-0 rounded-full bg-red-400 animate-ping opacity-75"></span>
          )}
          <Mic className="w-6 h-6 relative z-10" />
        </button>
      </div>

      {/* POPUP VOICE ASSISTANT INTERACTION MODAL / DRAWER */}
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
                  {lang === 'kn' ? 'AgriSense AI ಧ್ವನಿ ಸಹಾಯಕ' : 'AgriSense AI Voice Assistant'}
                </h3>
                <span className="text-[10px] text-farm-300 font-bold uppercase tracking-wider block">
                  {lang === 'kn' ? 'ಸ್ವಾಭಾವಿಕ ಕನ್ನಡ & ಇಂಗ್ಲಿಷ್ ಸಂವಾದ' : 'Human Natural Language (EN & KN)'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Language Switch button inside assistant */}
              <button
                type="button"
                onClick={() => {
                  const newLang = lang === 'kn' ? 'en' : 'kn';
                  setLanguage(newLang);
                  const msg = newLang === 'kn'
                    ? "ಖಂಡಿತ, ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಲಾಗಿದೆ!"
                    : "Switched to English!";
                  setAiResponse(msg);
                  speak(msg, newLang);
                }}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-farm-400 border border-slate-700 flex items-center gap-1 transition-colors"
                title="Toggle Language"
              >
                <Globe className="w-3 h-3" />
                <span>{lang === 'kn' ? 'ಕನ್ನಡ' : 'English'}</span>
              </button>

              {/* Mute / Unmute Button */}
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

              {/* Close Button */}
              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  if (recognitionRef.current) {
                    try { recognitionRef.current.abort(); } catch (e) {}
                  }
                  setIsListening(false);
                  setIsOpen(false);
                }}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="p-4 space-y-4 max-h-[390px] overflow-y-auto custom-scrollbar bg-slate-50">
            
            {/* Live Audio Feedback Card */}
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
                {isListening
                  ? (lang === 'kn' ? '🎙️ ನಿಮ್ಮ ಧ್ವನಿ ಆಲಿಸಲಾಗುತ್ತಿದೆ... ಸಹಜವಾಗಿ ಮಾತನಾಡಿ' : '🎙️ Listening... Speak naturally')
                  : (lang === 'kn' ? 'ಮಾತನಾಡಲು ಮೈಕ್ರೋಫೋನ್ ಬಟನ್ ಒತ್ತಿ (ಅಥವಾ "Hi Agri" ಎನ್ನಿ)' : 'Tap mic or say "Hi Agri" anytime')}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {lang === 'kn' ? 'ಸ್ವಾಭಾವಿಕ ಮಾನವ ಕನ್ನಡ ಧ್ವನಿ & ಎಲ್ಲಾ ಪ್ರಾದೇಶಿಕ ಶೈಲಿಗಳು' : 'Natural human speech & all Karnataka regional slangs'}
              </p>

              {/* Spoken Transcript display */}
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

            {/* AI Assistant Spoken Output Speech Bubble */}
            {aiResponse && (
              <div className="p-3.5 rounded-2xl bg-farm-50 border border-farm-200 text-farm-900 text-xs sm:text-sm font-medium leading-relaxed flex items-start gap-2.5 shadow-sm">
                <Smile className="w-4 h-4 text-farm-600 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <span className="text-[10px] font-bold text-farm-700 uppercase tracking-wider block mb-0.5">
                    {lang === 'kn' ? 'AI ಪ್ರತಿಕ್ರಿಯೆ:' : 'AI Response:'}
                  </span>
                  <p>{aiResponse}</p>
                </div>
                {!isMuted && (
                  <button
                    type="button"
                    onClick={() => speak(aiResponse)}
                    className="p-1 rounded-lg bg-farm-100 hover:bg-farm-200 text-farm-700 shrink-0"
                    title="Replay Voice"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}

            {/* Quick Suggested Natural Voice Commands */}
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2 flex items-center gap-1">
                <HelpCircle className="w-3 h-3 text-farm-600" />
                <span>{lang === 'kn' ? 'ನೀವು ಸಹಜವಾಗಿ ಹೀಗೆ ಹೇಳಬಹುದು:' : 'Speak naturally in any slang or tap:'}</span>
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  lang === 'kn' ? 'ಹಾಯ್ ಅಗ್ರಿ' : 'Hi Agri',
                  lang === 'kn' ? 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ತೋರಿಸು' : 'Show dashboard',
                  lang === 'kn' ? 'ಯಾವ ಬೆಳೆ ಬೆಳಿಬೇಕು?' : 'What crop should I grow?',
                  lang === 'kn' ? 'ಎಲೆ ರೋಗ ನೋಡಬೇಕು' : 'Check leaf disease',
                  lang === 'kn' ? 'ಇವತ್ತು ಮಳೆ ಬರುತ್ತಾ?' : 'Will it rain today?',
                  lang === 'kn' ? 'ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ರೇಟ್ ಎಷ್ಟಿದೆ?' : 'Mandi prices',
                  lang === 'kn' ? 'ಸಾರಜನಕ ತೊಂಬತ್ತು ಹಾಕು' : 'Set Nitrogen to 90',
                  lang === 'kn' ? 'ಧಾರವಾಡ ಜಿಲ್ಲೆ' : 'Dharwad district',
                  lang === 'kn' ? 'ಇಂಗ್ಲಿಷ್‌ಗೆ ಬದಲಾಯಿಸು' : 'Talk in Kannada'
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
                    💬 {sug}
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Bottom typed command fallback bar */}
          <form onSubmit={handleTextSubmit} className="p-3 bg-white border-t border-slate-200 flex items-center gap-2">
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder={lang === 'kn' ? 'ಧ್ವನಿ ಆಜ್ಞೆಯನ್ನು ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಮಾತನಾಡಿ...' : 'Type anything or talk naturally...'}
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
