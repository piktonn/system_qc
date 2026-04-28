const express = require('express');
const router = express.Router();
const qcController = require('../controllers/qcController');
const { verifyToken, verifyRole } = require('../middleware/authMiddleware');

router.use(verifyToken);

router.get('/', qcController.getQcReports);
router.post('/', verifyRole(['QC Inspector', 'Supervisor']), qcController.createQcReport);

module.exports = router;
