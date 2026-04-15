const express = require('express');

const authController = require('../controllers/authController');

const router = express.Router();

router.get('/GetAllUsers', authController.GetAllUsers)

router.post('/RegisterUser', authController.RegisterUser);

router.post('/LoginUser', authController.LoginUser);

module.exports = router;