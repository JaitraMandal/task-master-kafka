const express = require('express');

const mailProducer = require('../rabbitMQ/mailProducer');

const router = express.Router();

router.post('/SendMessage', mailProducer.SendMessage)

module.exports = router;