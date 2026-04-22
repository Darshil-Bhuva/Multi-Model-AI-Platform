export const translations = {
  "Multi-Model AI Platform": { hindi: "मल्टी-मॉडल एआई प्लेटफॉर्म" },
  "New Chat": { hindi: "नई चैट" },
  "Model Selector": { hindi: "मॉडल चयनकर्ता" },
  "Search chats...": { hindi: "चैट खोजें..." },
  "Chat History": { hindi: "चैट इतिहास" },
  "No chats found": { hindi: "कोई चैट नहीं मिली" },
  "No previous chats": { hindi: "कोई पिछली चैट नहीं" },
  "Settings": { hindi: "सेटिंग्स" },
  "Log Out": { hindi: "लॉग आउट" },
  "Please select an AI model from the sidebar to begin your conversation.": { hindi: "कृपया अपनी बातचीत शुरू करने के लिए साइडबार से एक एआई मॉडल चुनें।" },
  "Where should we start?": { hindi: "हम कहाँ से शुरू करें?" },
  "By messaging": { hindi: "संदेश भेजकर" },
  "you agree to our Terms and Privacy Policy.": { hindi: "आप हमारी शर्तों और गोपनीयता नीति से सहमत हैं।" },
  "Ask anything...": { hindi: "कुछ भी पूछें..." },
  "Start a group chat": { hindi: "ग्रुप चैट शुरू करें" },
  "Unpin chat": { hindi: "चैट अनपिन करें" },
  "Pin chat": { hindi: "चैट पिन करें" },
  "Delete Chat": { hindi: "चैट हटाएं" },
  "AI Assistant": { hindi: "एआई सहायक" },
  "Advanced reasoning & math": { hindi: "उन्नत तर्क और गणित" },
  "Lightning fast responses": { hindi: "बिजली की तेजी से प्रतिक्रिया" },
  "Enterprise Grade AI": { hindi: "एंटरप्राइज ग्रेड एआई" },
  "OpenRouter": { hindi: "ओपनराउटर" },
  "Platform Settings": { hindi: "प्लेटफ़ॉर्म सेटिंग्स" },
  "General": { hindi: "सामान्य" },
  "Theme Appearance": { hindi: "थीम की उपस्थिति" },
  "Language": { hindi: "भाषा" },
  "System Default": { hindi: "सिस्टम डिफ़ॉल्ट" },
  "Dark Mode": { hindi: "डार्क मोड" },
  "Light Mode": { hindi: "लाइट मोड" },
  "Data Controls": { hindi: "डेटा नियंत्रण" },
  "Clear all chats": { hindi: "सभी चैट साफ़ करें" },
  "Permanently remove all conversation history.": { hindi: "सभी बातचीत का इतिहास स्थायी रूप से हटा दें।" },
  "Clear History": { hindi: "इतिहास साफ़ करें" },
  "Export data": { hindi: "डेटा निर्यात करें" },
  "Download your conversations in JSON format.": { hindi: "JSON प्रारूप में अपनी बातचीत डाउनलोड करें।" },
  "Export": { hindi: "निर्यात" },
  "Delete Account": { hindi: "खाता हटाएं" },
  "Permanently delete your account and all data.": { hindi: "स्थायी रूप से अपना खाता और सभी डेटा हटा दें।" },
  "Are you sure you want to delete your account? This will immediately cancel your subscription and you will lose all access to your chats. This action cannot be undone.": { hindi: "क्या आप वाकई अपना खाता हटाना चाहते हैं? यह आपकी सदस्यता को तुरंत रद्द कर देगा और आप अपनी चैट तक सभी पहुंच खो देंगे। इस क्रिया को पूर्ववत नहीं किया जा सकता है।" }
};

export const t = (key, lang) => {
  if (lang === 'hindi' && translations[key] && translations[key].hindi) {
    return translations[key].hindi;
  }
  return key;
};
