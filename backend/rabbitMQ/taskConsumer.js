const amqp = require("amqplib");

async function ConsumeTaskMessage() {
  try {
    const connection = await amqp.connect("amqp://localhost");
    const channel = await connection.createChannel();

    const exchangeName = "task_exchange";

    await channel.assertExchange(exchangeName, "fanout", { durable: true });
    
    const taskQueue = await channel.assertQueue("", { exclusive : true });

    await channel.bindQueue(taskQueue.queue, exchangeName, "");

    channel.consume(taskQueue.queue, (message) => {
      if (message != null) {      
        console.log(JSON.parse(message.content.toString()));       
        channel.ack(message);
      }
    });
  } catch (error) {
      console.log(error);
  }
}

module.exports = { ConsumeTaskMessage };
