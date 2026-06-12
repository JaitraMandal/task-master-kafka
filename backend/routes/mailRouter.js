const express = require('express');

const router = express.Router();

const mailController = require("../controllers/mailController")

router.post('/SendMessage', mailController.SendMessage)

module.exports = router;