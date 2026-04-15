const express = require('express');

const taskController = require('../controllers/taskController');

const router = express.Router();

router.get('/GetAllTasks', taskController.GetAllTasks);

router.post('/AddTask', taskController.AddTask)

router.post('/ModifyTask', taskController.ModifyTask)

router.post('/DeleteTaskByTaskId', taskController.DeleteTaskByTaskId)

module.exports = router;