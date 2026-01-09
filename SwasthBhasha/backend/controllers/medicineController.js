const Medicine = require('../models/Medicine');
const History = require('../models/History');
const translationService = require('../services/translationService');

// @route   POST api/medicines
// @desc    Create a new medicine
// @access  Private
exports.createMedicine = async (req, res, next) => {
  try {
    const { name, genericName, description, dosage, sideEffects } = req.body;
    
    // Create medicine
    const medicine = new Medicine({
      name,
      genericName,
      description,
      dosage,
      sideEffects,
      createdBy: req.user.id
    });
    
    await medicine.save();
    res.status(201).json(medicine);
  } catch (err) {
    next(err);
  }
};

// @route   GET api/medicines
// @desc    Get all medicines
// @access  Private
exports.getAllMedicines = async (req, res, next) => {
  try {
    const medicines = await Medicine.find()
      .sort({ createdAt: -1 })
      .limit(20);
    
    res.json(medicines);
  } catch (err) {
    next(err);
  }
};

// @route   GET api/medicines/:id
// @desc    Get medicine by ID
// @access  Private
exports.getMedicineById = async (req, res, next) => {
  try {
    const medicine = await Medicine.findById(req.params.id);
    
    if (!medicine) {
      return res.status(404).json({ msg: 'Medicine not found' });
    }
    
    res.json(medicine);
  } catch (err) {
    next(err);
  }
};

// @route   PUT api/medicines/:id
// @desc    Update medicine
// @access  Private
exports.updateMedicine = async (req, res, next) => {
  try {
    const { name, genericName, description, dosage, sideEffects } = req.body;
    
    // Find medicine
    let medicine = await Medicine.findById(req.params.id);
    
    if (!medicine) {
      return res.status(404).json({ msg: 'Medicine not found' });
    }
    
    // Update fields
    medicine.name = name || medicine.name;
    medicine.genericName = genericName || medicine.genericName;
    medicine.description = description || medicine.description;
    medicine.dosage = dosage || medicine.dosage;
    medicine.sideEffects = sideEffects || medicine.sideEffects;
    medicine.updatedAt = Date.now();
    
    await medicine.save();
    res.json(medicine);
  } catch (err) {
    next(err);
  }
};

// @route   DELETE api/medicines/:id
// @desc    Delete medicine
// @access  Private
exports.deleteMedicine = async (req, res, next) => {
  try {
    const medicine = await Medicine.findById(req.params.id);
    
    if (!medicine) {
      return res.status(404).json({ msg: 'Medicine not found' });
    }
    
    // Check user
    if (medicine.createdBy.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'User not authorized' });
    }
    
    await medicine.remove();
    res.json({ msg: 'Medicine removed' });
  } catch (err) {
    next(err);
  }
};

// @route   GET api/medicines/search
// @desc    Search medicines
// @access  Private
exports.searchMedicines = async (req, res, next) => {
  try {
    const { query } = req.query;
    
    if (!query) {
      return res.status(400).json({ msg: 'Search query is required' });
    }
    
    const medicines = await Medicine.find({
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { genericName: { $regex: query, $options: 'i' } },
        { description: { $regex: query, $options: 'i' } }
      ]
    }).limit(10);
    
    res.json(medicines);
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
