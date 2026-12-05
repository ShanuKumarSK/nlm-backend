const express = require('express');
const router = express.Router();
const { saveVillage } = require('../controllers/pmaygVillageController');

router.post('/answer', saveVillage);
router.all('/answer', (req, res) =>
  res.set('Allow', 'POST').status(405).json({ success: false, error: 'Method not allowed' })
);

module.exports = router;