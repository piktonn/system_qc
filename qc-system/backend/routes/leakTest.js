const express = require('express');
const router = express.Router();
const leakTestController = require('../controllers/leakTestController');
const { verifyToken, verifyRole } = require('../middleware/authMiddleware');

router.use(verifyToken);

router.get('/', leakTestController.getLeakTests);
router.post('/', verifyRole(['QC Inspector', 'Supervisor']), leakTestController.createLeakTest);

module.exports = router;
