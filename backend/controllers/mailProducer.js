const amqp = require("amqplib");
const MailInfoDTO = require('../DTOs/MailInfoDTO');

exports.SendMessage = async (req, res) => {
  try {   
    const connection = await amqp.connect("amqp://localhost");
    const channel = await connection.createChannel();

    const exchangeName = "mail_exchange";
    const queueName = "mail_queue";

    const routingKey = "send_mail";    

    
    await channel.assertExchange(exchangeName, "direct", { durable: true });
    
    await channel.assertQueue(queueName, { durable: true });
    
    await channel.bindQueue(queueName, exchangeName, routingKey);
    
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
