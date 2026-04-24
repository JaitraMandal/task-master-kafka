const amqp = require("amqplib");
const { randomInt } = require("crypto");

exports.SendMessage = async (req, res) => {
  try {   
    const connection = await amqp.connect("amqp://localhost");
    const channel = await connection.createChannel();

    const exchangeName = "mail_exchange";
    const queueName = "mail_queue";

    const routingKey = "send_mail";

    const ticketId = randomInt(0, 100000000);

    const message = {
      from: "jaitramandal19@gmail.com",
      to: req.body.mailInfo.email,
      subject: `Ticket generated: ${ticketId}.`,
      text: `Hey ${req.body.mailInfo.firstName}! 

              We hear you. Rest assured we are looking into your issue! 
                
              Have a good one!
              
              Warm regards.
              
              Team TaskMaster`,
    };

    await channel.assertExchange(exchangeName, "direct", { durable: true });

    await channel.assertQueue(queueName, { durable: true });

    await channel.bindQueue(queueName, exchangeName, routingKey);

    channel.publish(
      exchangeName,
      routingKey,
      Buffer.from(JSON.stringify(message)),
    );    

    setTimeout(() => {
      connection.close();
      res.status(200).json(message);
    }, 500);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
