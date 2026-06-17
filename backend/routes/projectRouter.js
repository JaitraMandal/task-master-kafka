const express = require('express');

const projectController = require('../controllers/projectController');

const verifyToken  = require("../middleware/authMiddleware");

const router = express.Router();

router.use(verifyToken)

router.get('/GetAllProjects', projectController.GetAllProjects);

router.post('/AddProject', projectController.AddProject)

router.post('/ModifyProject', projectController.ModifyProject)

router.post('/DeleteProjectByProjectId', projectController.DeleteProjectByProjectId)

module.exports = router;