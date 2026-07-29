const express = require('express');
const router = express.Router();
const caseController = require('../Controllers/caseController');
const { protect, authorize } = require('../Middleware/authMiddleware');

router.use(protect);

router.route('/')
    .post(caseController.createCase)
    .get(caseController.getCases);

router.route('/:id')
    .get(caseController.getCaseById)
    .put(caseController.updateCase)
    .delete(caseController.deleteCase);

router.get('/stats', caseController.getCaseStats);
router.post('/:id/assign', caseController.assignTeam);
router.post('/:id/status', caseController.updateStatus);

module.exports = router;