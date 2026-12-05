const express = require('express');
const router = express.Router();
const { saveDistrict } = require('../controllers/pmaygDistrictController');

router.post('/answer', saveDistrict);
router.all('/answer', (req, res) =>
  res.set('Allow', 'POST').status(405).json({ success: false, error: 'Method not allowed' })
);

module.exports = router;