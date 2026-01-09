const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const medicineController = require('../controllers/medicineController');


// @route   POST api/medicines
// @desc    Create a new medicine
// @access  Private
router.post('/', auth, medicineController.createMedicine);

// @route   GET api/medicines
// @desc    Get all medicines
// @access  Private
router.get('/', auth, medicineController.getAllMedicines);

// @route   GET api/medicines/search
// @desc    Search medicines
// @access  Private
router.get('/search', auth, medicineController.searchMedicines);

// @route   GET api/medicines/:id
// @desc    Get medicine by ID
// @access  Private
router.get('/:id', auth, medicineController.getMedicineById);

// @route   PUT api/medicines/:id
// @desc    Update medicine
// @access  Private
router.put('/:id', auth, medicineController.updateMedicine);

// @route   DELETE api/medicines/:id
// @desc    Delete medicine
// @access  Private
router.delete('/:id', auth, medicineController.deleteMedicine);

// @route   GET api/medicines/:id/translate
// @desc    Get medicine with translations
// @access  Private
router.get('/:id/translate', auth, medicineController.getMedicineWithTranslations);

module.exports = router;
router.get('/test-translate/:id', auth, async (req, res) => {
  try {
    const medicine = await Medicine.findById(req.params.id);
    if (!medicine) {
      return res.status(404).json({ msg: 'Medicine not found' });
    }
    res.json({ 
      message: 'Medicine found, translation would happen here',
      medicine: {
        id: medicine._id,
        name: medicine.name,
        genericName: medicine.genericName
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});