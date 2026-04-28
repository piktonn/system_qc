const express = require('express');
const router = express.Router();
const masterController = require('../controllers/masterController');
const { verifyToken } = require('../middleware/authMiddleware');

router.use(verifyToken);

router.get('/products', masterController.getProducts);
router.get('/machines', masterController.getMachines);
router.get('/shifts', masterController.getShifts);
router.get('/problems', masterController.getProblems);
router.get('/technicians', masterController.getTechnicians);

module.exports = router;
