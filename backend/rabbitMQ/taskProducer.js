const amqp = require("amqplib");
const TaskDTO = require("../DTOs/TaskDTO");


async function SendTaskToExchange(task) {
  try {   
    const connection = await amqp.connect("amqp://localhost");
    const channel = await connection.createChannel();

    const exchangeName = "task_exchange";   
    
    const routingKey  = "";
    
    await channel.assertExchange(exchangeName, "fanout", { durable: true });   
   
    const taskObj = new TaskDTO(task);    

    const taskObjMessage = JSON.stringify(taskObj);

    channel.publish(
      exchangeName,
      routingKey,
      Buffer.from(taskObjMessage),
      { persistent: true}
    );    

    setTimeout(() => {
      connection.close();      
    }, 500);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { SendTaskToExchange }
