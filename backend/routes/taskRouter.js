const express = require('express');

const taskController = require('../controllers/taskController');

const router = express.Router();

router.get('/GetAllTasks', taskController.GetAllTasks)

module.exports = router;