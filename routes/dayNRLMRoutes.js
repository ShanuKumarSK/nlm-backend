
const express = require('express');
const router = express.Router();

const { saveDAYNRLM } = require('../controllers/dayNrlmController');

router.post('/save', saveDAYNRLM);

router.all('/save', (req, res) =>
    res.set('Allow', 'POST').status(405).json({
        success: false,
        error: 'Method not allowed',
    })
);

module.exports = router;
