
let isVoiceInput = false;
let lang = "hi-IN";
let welcomeSpoken = false;
let recognition = null;
let isListening = false;

/* ================= SAFETY ================= */

const blockedWords = [
  "pagal", "bewakoof", "chutiya", "gobar", "idiot", "stupid",
  "bomb", "terrorist", "terrorism", "attack", "blast",
  "explosion", "gun", "weapon", "kill", "murder", "suicide",
  "drugs", "बम", "आतंक", "आतंकवादी", "हमला", "विस्फोट", "हत्या"
];

function isBlocked(text) {
  const normalized = text.toLowerCase();
  return blockedWords.some(word => {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(
      `(^|[^a-zA-Z0-9])${escaped}($|[^a-zA-Z0-9])`,
      "i"
    ).test(normalized);
  });
}

function detectLanguage(text) {
  return /[\u0900-\u097F]/.test(text) ? "hi-IN" : "en-IN";
}

function voiceEnabled() {
  const toggle = document.getElementById("voiceToggle");
  return toggle ? toggle.checked : true;
}

/* ================= UNIVERSITY DATA ================= */

const DATA = {
  courses: [
    "B.Tech (CSE / IT / AI / DS)",
    "B.Tech (ME / Civil / ECE)",
    "M.Tech", "BCA", "MCA", "B.Sc", "M.Sc",
    "BBA", "MBA", "B.Com", "B.Sc Nursing", "BPT", "MLT"
  ],

  fees: [
    "B.Tech – ₹1,20,000",
    "B.Tech (ME/Civil/ECE) – ₹1,15,000",
    "M.Tech – ₹1,50,000",
    "BCA – ₹1,00,000",
    "MCA – ₹1,30,000",
    "B.Sc – ₹1,20,000",
    "M.Sc – ₹1,30,000",
    "BBA – ₹1,10,000",
    "MBA – ₹1,60,000",
    "B.Com – ₹1,00,000",
    "B.Sc Nursing – ₹1,80,000",
    "BPT – ₹1,50,000",
    "MLT – ₹1,40,000"
  ],

  facilities:
    "Smart classrooms, laboratories, central library, Wi-Fi, " +
    "hostel, sports complex, gym, cafeteria, medical facility, " +
    "auditorium and transport.",

  placements:
    "Placement information should be verified from the official " +
    "Jaipur National University website or placement department.",

  academics:
    "Academic programmes, faculty information, practical learning " +
    "and internship opportunities. Confirm programme-specific " +
    "details with the university.",

  authorities:
    "For current Chancellor, Pro-Chancellor and Vice-Chancellor " +
    "details, please consult the official university website.",

  transport:
    "For current bus routes, timings and transport fees, " +
    "contact the university transport department."
};

/* ================= CHAT INITIALIZATION ================= */

function startChat() {
  const chatbox = document.getElementById("chatbox");
  const options = document.getElementById("options");

  if (!chatbox || !options) {
    console.error("Chatbot HTML elements were not found.");
    return;
  }

  chatbox.innerHTML = "";

  addBot(
    "🙏 नमस्कार / Welcome<br>" +
    "Jaipur National University Enquiry Desk में आपका स्वागत है।"
  );

  options.innerHTML = `
    <button type="button" onclick="show('courses')">Courses</button>
    <button type="button" onclick="show('fees')">Fees</button>
    <button type="button" onclick="show('academics')">Academics</button>
    <button type="button" onclick="show('placements')">Placements</button>
    <button type="button" onclick="show('facilities')">Facilities</button>
    <button type="button" onclick="show('authorities')">Authorities</button>
    <button type="button" onclick="show('transport')">Transport</button>
  `;
}

/* ================= QUICK ANSWERS ================= */

function show(type) {
  const headings = {
    courses: "Available Courses",
    fees: "Fee Structure (Please verify current fees officially)",
    facilities: "Campus Facilities",
    placements: "Placements",
    academics: "Academics",
    authorities: "University Authorities",
    transport: "Transport Facility"
  };

  if (!Object.prototype.hasOwnProperty.call(DATA, type)) return;

  const heading = headings[type];
  const content = Array.isArray(DATA[type])
    ? DATA[type].join("<br>")
    : DATA[type];

  addBot(`<b>${heading}</b><br>${content}`);
}

/* ================= MESSAGE HANDLING ================= */

function sendMessage() {
  const input = document.getElementById("userInput");

  if (!input) {
    console.error("The userInput element was not found.");
    return;
  }

  const raw = input.value.trim();
  if (!raw) return;

  lang = detectLanguage(raw);
  addUser(raw);

  if (isBlocked(raw)) {
    const reply = lang === "hi-IN"
      ? "माफ़ कीजिए, मैं इस अनुरोध में सहायता नहीं कर सकता।"
      : "Sorry, I cannot help with that request.";

    addBot(reply);
    speakIfNeeded(reply);
    reset();
    return;
  }

  const msg = raw.toLowerCase();

  const intents = [
    {
      type: "courses",
      pattern: /course|courses|कोर्स|पाठ्यक्रम|subjects|programmes|programs/
    },
    {
      type: "fees",
      pattern: /fee|fees|फीस|शुल्क|charges|tuition/
    },
    {
      type: "facilities",
      pattern: /facility|facilities|सुविधा|सुविधाएं|infrastructure|hostel|wifi|library|लाइब्रेरी/
    },
    {
      type: "placements",
      pattern: /placement|placements|package|प्लेसमेंट|नौकरी|recruiter/
    },
    {
      type: "academics",
      pattern: /academic|academics|पढ़ाई|faculty|study|exam|examination|semester/
    },
    {
      type: "authorities",
      pattern: /authority|authorities|chancellor|vice.?chancellor|प्रशासन/
    },
    {
      type: "transport",
      pattern: /transport|bus|transportation|बस|यातायात/
    }
  ];

  const match = intents.find(intent => intent.pattern.test(msg));

  if (match) {
    show(match.type);
    speakIfNeeded(
      lang === "hi-IN"
        ? "आपके सवाल से संबंधित जानकारी स्क्रीन पर दिखाई गई है।"
        : "The requested information is displayed on the screen."
    );
    reset();
    return;
  }

  const fallback = lang === "hi-IN"
    ? "कृपया कोर्स, फीस, सुविधाओं, प्लेसमेंट, पढ़ाई या ट्रांसपोर्ट के बारे में पूछें।"
    : "Please ask about courses, fees, facilities, placements, academics or transport.";

  addBot(fallback);
  speakIfNeeded(fallback);
  reset();
}

/* ================= SAFE CHAT DISPLAY ================= */

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function addBot(html) {
  const chatbox = document.getElementById("chatbox");
  if (!chatbox) return;

  const message = document.createElement("div");
  message.className = "bot";
  message.innerHTML = html;
  chatbox.appendChild(message);
  chatbox.scrollTop = chatbox.scrollHeight;
}

function addUser(text) {
  const chatbox = document.getElementById("chatbox");
  if (!chatbox) return;

  const message = document.createElement("div");
  message.className = "user";
  message.textContent = text;
  chatbox.appendChild(message);
  chatbox.scrollTop = chatbox.scrollHeight;
}

function reset() {
  isVoiceInput = false;

  const input = document.getElementById("userInput");
  if (input) input.value = "";
}

function speakIfNeeded(text) {
  if (isVoiceInput && voiceEnabled()) {
    speak(text, lang);
  }
}

/* ================= SPEECH OUTPUT ================= */

function speak(text, language) {
  if (!("speechSynthesis" in window)) {
    console.warn("Speech output is not supported in this browser.");
    return;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(
    String(text).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ")
  );

  utterance.lang = language || "en-IN";
  utterance.rate = 1;
  utterance.pitch = 1;

  window.speechSynthesis.speak(utterance);
}

/* ================= VOICE INPUT ================= */

function startVoice() {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    addBot(
      "Voice recognition is not supported in this browser. " +
      "Please try the latest Google Chrome or Microsoft Edge."
    );
    return;
  }

  if (isListening) {
    if (recognition) recognition.stop();
    return;
  }

  const input = document.getElementById("userInput");

  if (!input) {
    console.error("The userInput field was not found.");
    return;
  }

  recognition = new SpeechRecognition();

  recognition.lang = lang || "hi-IN";
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  isListening = true;
  isVoiceInput = true;

  addBot("🎙️ सुन रहा हूँ... / Listening...");

  recognition.onresult = function (event) {
    const transcript = event.results[0][0].transcript.trim();

    if (!transcript) {
      addBot("No speech detected. Please try again.");
      isVoiceInput = false;
      return;
    }

    input.value = transcript;
    lang = detectLanguage(transcript);
    sendMessage();
  };

  recognition.onerror = function (event) {
    console.error("Speech recognition error:", event.error);

    const messages = {
      "not-allowed":
        "Microphone permission denied. Allow microphone access in browser settings.",
      "service-not-allowed":
        "Speech recognition service is blocked by the browser.",
      "no-speech":
        "No speech detected. Please speak clearly and try again.",
      "audio-capture":
        "No working microphone was found. Check your microphone connection.",
      "network":
        "Speech recognition network error. Check your internet connection.",
      "language-not-supported":
        "This recognition language is not supported by the browser."
    };

    addBot(
      messages[event.error] ||
      "Voice recognition failed. Please try again or type your question."
    );

    isVoiceInput = false;
  };

  recognition.onend = function () {
    isListening = false;
    recognition = null;
  };

  try {
    recognition.start();
  } catch (error) {
    isListening = false;
    isVoiceInput = false;
    recognition = null;

    console.error("Could not start voice recognition:", error);
    addBot("Could not start the microphone. Please try again.");
  }
}

/* ================= SEND WITH ENTER ================= */

document.addEventListener("DOMContentLoaded", function () {
  const input = document.getElementById("userInput");

  if (input) {
    input.addEventListener("keydown", function (event) {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
      }
    });
  }
});

/* ================= WELCOME VOICE ================= */

document.addEventListener("click", function welcomeOnce() {
  if (!welcomeSpoken && voiceEnabled()) {
    speak(
      "नमस्कार, आपका स्वागत है जयपुर नेशनल यूनिवर्सिटी के इन्क्वायरी डेस्क पर",
      "hi-IN"
    );
    welcomeSpoken = true;
  }

  document.removeEventListener("click", welcomeOnce);
});
