const express = require('express');
const router = express.Router();
const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  addComment,
  getTaskStats
} = require('../Controllers/taskController');
const { protect } = require('../Middleware/authMiddleware');

// All routes are protected
router.use(protect);

// Task routes
router.route('/')
  .post(createTask)
  .get(getTasks);

router.route('/:id')
  .get(getTaskById)
  .put(updateTask)
  .delete(deleteTask);

router.route('/:id/comment')
  .post(addComment);

router.route('/stats')
  .get(getTaskStats);

module.exports = router;