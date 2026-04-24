const amqp = require("amqplib");

async function ConsumeMessage() {
  try {    
    const connection = await amqp.connect("amqp://localhost");
    const channel = await connection.createChannel();

    const queueName = "mail_queue";        

    await channel.assertQueue(queueName, { durable: true });  

    channel.consume(
      queueName,
      (message) => {
        if(message != null){          
          channel.ack(message);
        }
      }
    );

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { ConsumeMessage };