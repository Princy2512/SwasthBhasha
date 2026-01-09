// services/translationService.js
const fetch = require('node-fetch');

// Translate text using LibreTranslate
exports.translateText = async (text, targetLanguage) => {
  try {
    // Map language codes to what LibreTranslate expects
    const languageMap = {
      'hi': 'hi',  // Hindi
      'ta': 'ta',  // Tamil
      'te': 'te',  // Telugu
      'bn': 'bn',  // Bengali
      'mr': 'mr',  // Marathi
      'gu': 'gu',  // Gujarati
      'kn': 'kn',  // Kannada
      'ml': 'ml',  // Malayalam
      'pa': 'pa',  // Punjabi
      'or': 'or'   // Odia
    };
    
    const targetLang = languageMap[targetLanguage.toLowerCase()] || 'en';
    
    const response = await fetch('https://libretranslate.de/translate', {
      method: 'POST',
      body: JSON.stringify({
        q: text,
        source: 'auto',
        target: targetLang,
        format: 'text'
      }),
      headers: { 'Content-Type': 'application/json' }
    });
    
    const data = await response.json();
    return data.translatedText;
  } catch (error) {
    console.error('Translation error:', error);
    // Fallback to mock translation if API fails
    return `[${targetLanguage}] ${text}`;
  }
};

// Translate medicine using LibreTranslate
exports.translateMedicine = async (medicine, targetLanguage) => {
  try {
    // Create a translated medicine object
    return {
      name: await exports.translateText(medicine.name, targetLanguage),
      genericName: await exports.translateText(medicine.genericName, targetLanguage),
      description: await exports.translateText(medicine.description, targetLanguage),
      dosage: await exports.translateText(medicine.dosage, targetLanguage),
      sideEffects: await exports.translateText(medicine.sideEffects, targetLanguage)
    };
  } catch (error) {
    console.error('Medicine translation error:', error);
    // Fallback to mock translation if API fails
    return {
      name: `[${targetLanguage}] ${medicine.name}`,
      genericName: `[${targetLanguage}] ${medicine.genericName}`,
      description: `[${targetLanguage}] ${medicine.description}`,
      dosage: `[${targetLanguage}] ${medicine.dosage}`,
      sideEffects: `[${targetLanguage}] ${medicine.sideEffects}`
    };
  }
};

// Get supported languages
exports.getSupportedLanguages = async () => {
  try {
    const response = await fetch('https://libretranslate.de/languages');
    const languages = await response.json();
    
    // Filter and format languages
    const supportedLanguages = languages
      .filter(lang => ['hi', 'ta', 'te', 'bn', 'mr', 'gu', 'kn', 'ml', 'pa', 'or', 'en'].includes(lang.code))
      .map(lang => ({
        name: lang.name.toLowerCase(),
        code: lang.code,
        nativeName: lang.name
      }));
    
    // Add missing Indian languages with mock data if they're not in the API response
    const expectedLanguages = [
      { name: 'hindi', code: 'hi', nativeName: 'हिंदी' },
      { name: 'tamil', code: 'ta', nativeName: 'தமிழ்' },
      { name: 'telugu', code: 'te', nativeName: 'తెలుగు' },
      { name: 'bengali', code: 'bn', nativeName: 'বাংলা' },
      { name: 'marathi', code: 'mr', nativeName: 'मराठी' },
      { name: 'gujarati', code: 'gu', nativeName: 'ગુજરાતી' },
      { name: 'kannada', code: 'kn', nativeName: 'ಕನ್ನಡ' },
      { name: 'malayalam', code: 'ml', nativeName: 'മലയാളം' },
      { name: 'punjabi', code: 'pa', nativeName: 'ਪੰਜਾਬੀ' },
      { name: 'odia', code: 'or', nativeName: 'ଓଡ଼ିଆ' }
    ];
    
    // Return the expected languages (for consistency)
    return expectedLanguages;
  } catch (error) {
    console.error('Error fetching languages:', error);
    // Fallback to hardcoded languages if API fails
    return [
      { name: 'hindi', code: 'hi', nativeName: 'हिंदी' },
      { name: 'tamil', code: 'ta', nativeName: 'தமிழ்' },
      { name: 'telugu', code: 'te', nativeName: 'తెలుగు' },
      { name: 'bengali', code: 'bn', nativeName: 'বাংলা' },
      { name: 'marathi', code: 'mr', nativeName: 'मराठी' },
      { name: 'gujarati', code: 'gu', nativeName: 'ગુજરાતી' },
      { name: 'kannada', code: 'kn', nativeName: 'ಕನ್ನಡ' },
      { name: 'malayalam', code: 'ml', nativeName: 'മലയാളം' },
      { name: 'punjabi', code: 'pa', nativeName: 'ਪੰਜਾਬੀ' },
      { name: 'odia', code: 'or', nativeName: 'ଓଡ଼ിଆ' }
    ];
  }
};

// Detect language
exports.detectLanguage = async (text) => {
  try {
    const response = await fetch('https://libretranslate.de/detect', {
      method: 'POST',
      body: JSON.stringify({
        q: text
      }),
      headers: { 'Content-Type': 'application/json' }
    });
    
    const detections = await response.json();
    if (detections && detections.length > 0) {
      return {
        language: detections[0].language,
        confidence: detections[0].confidence
      };
    }
    
    // Default to English if detection fails
    return { language: 'en', confidence: 1 };
  } catch (error) {
    console.error('Language detection error:', error);
    // Fallback if API fails
    return { language: 'en', confidence: 1 };
  }
};