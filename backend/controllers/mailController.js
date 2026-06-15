
const MailInfoDTO = require('../DTOs/MailInfoDTO');
const { ProduceMail } = require("../kafka/kafkaMailProducer")

exports.SendMessage = async (req, res) => {
  try {
    const mailObj = new MailInfoDTO(req.body.mailInfo);
    if (mailObj != null || mailObj != undefined) {
      let brokers = ["localhost:9092"];
      let topic = "mail-events";

      await ProduceMail(brokers, topic, mailObj);
      res.status(200).json(mailObj);
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};