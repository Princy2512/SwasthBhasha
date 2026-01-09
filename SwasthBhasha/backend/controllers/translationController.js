const translationService = require('../services/translationService');

// @route   POST api/translations
// @desc    Translate text to specified language
// @access  Private
exports.translateText = async (req, res, next) => {
  try {
    const { text, targetLanguage } = req.body;
    
    if (!text || !targetLanguage) {
      return res.status(400).json({ msg: 'Text and target language are required' });
    }
    
    const translation = await translationService.translateText(text, targetLanguage);
    res.json({ translation });
  } catch (err) {
    next(err);
  }
};

// @route   GET api/translations/languages
// @desc    Get supported languages
// @access  Public
exports.getSupportedLanguages = async (req, res, next) => {
  try {
    const languages = await translationService.getSupportedLanguages();
    res.json(languages);
  } catch (err) {
    next(err);
  }
};
// @route   GET api/medicines/:id/translate
// @desc    Get medicine with translations
// @access  Private
exports.getMedicineWithTranslations = async (req, res, next) => {
  try {
    const { languages } = req.query;
    
    if (!languages) {
      return res.status(400).json({ msg: 'Languages are required' });
    }
    
    const languageArray = languages.split(',');
    
    // Find medicine
    const medicine = await Medicine.findById(req.params.id);
    
    if (!medicine) {
      return res.status(404).json({ msg: 'Medicine not found' });
    }
    
    // Check if translations exist for all requested languages
    const missingTranslations = languageArray.filter(
      lang => !medicine.translations.has(lang)
    );
    
    // If there are missing translations, get them
    if (missingTranslations.length > 0) {
      for (const language of missingTranslations) {
        const translation = await translationService.translateMedicine(medicine, language);
        medicine.translations.set(language, translation);
      }
      
      await medicine.save();
    }
    
    // Record in history
    await History.create({
      user: req.user.id,
      medicine: medicine._id,
      languages: languageArray
    });
    
    res.json(medicine);
  } catch (err) {
    next(err);
  }
};
exports.getMedicineWithTranslations = async (req, res, next) => {
  try {
    console.log('Translation request received for medicine ID:', req.params.id);
    console.log('Languages requested:', req.query.languages);
    
    const { languages } = req.query;
    
    if (!languages) {
      return res.status(400).json({ msg: 'Languages are required' });
    }
    
    const languageArray = languages.split(',');
    console.log('Language array:', languageArray);
    
    // Find medicine
    const medicine = await Medicine.findById(req.params.id);
    
    if (!medicine) {
      console.log('Medicine not found with ID:', req.params.id);
      return res.status(404).json({ msg: 'Medicine not found' });
    }
    
    console.log('Medicine found:', medicine.name);
    
    // Rest of the function...
    
  } catch (err) {
    console.error('Error in getMedicineWithTranslations:', err);
    next(err);
  }
};

