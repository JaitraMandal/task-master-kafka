const amqp = require("amqplib");
const MailInfoDTO = require('../DTOs/MailInfoDTO');

exports.SendMessage = async (req, res) => {
  try {   
    const connection = await amqp.connect("amqp://localhost");
    const channel = await connection.createChannel();

    const exchangeName = "mail_exchange";    

    const routingKey = "mail.sent"
    
    await channel.assertExchange(exchangeName, "topic", { durable: true });   
   
    const mailObj = new MailInfoDTO(req.body.mailInfo);    

    channel.publish(
      exchangeName,
      routingKey,
      Buffer.from(JSON.stringify(mailObj)),
    );    

    setTimeout(() => {
      connection.close();
      res.status(200).json(mailObj);
    }, 500);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
