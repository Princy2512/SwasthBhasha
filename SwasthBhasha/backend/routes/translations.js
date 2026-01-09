const express = require('express');
const router = express.Router();
const translationController = require('../controllers/translationController');
const auth = require('../middleware/auth');
const medicineController = require('../controllers/medicineController');

// @route   POST api/translations
// @desc    Translate text to specified language
// @access  Private
router.post('/', auth, translationController.translateText);
// @route   GET api/medicines/:id/translate
// @desc    Get medicine with translations
// @access  Private
router.get('/:id/translate', auth, medicineController.getMedicineWithTranslations);

// @route   GET api/translations/languages
// @desc    Get supported languages
// @access  Public
router.get('/languages', translationController.getSupportedLanguages);

module.exports = router;