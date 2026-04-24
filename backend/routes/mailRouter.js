const express = require('express');

const mailProducer = require('../controllers/mailProducer');

const router = express.Router();

router.post('/SendMessage', mailProducer.SendMessage)

module.exports = router;