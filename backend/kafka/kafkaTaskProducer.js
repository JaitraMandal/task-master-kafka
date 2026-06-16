const { Kafka } = require("kafkajs");
const TaskDTO = require('../DTOs/TaskDTO');

async function ProduceTask(brokers, topic, taskContents, connectionTimeout = 3000, requestTimeout = 30000, clientId = "task-producer") {
  try{
    const kafka = new Kafka({
      clientId: clientId,
      brokers: brokers,
      connectionTimeout: connectionTimeout,
      requestTimeout: requestTimeout
    });

    const producer = kafka.producer();    

    try{
      await producer.connect();

      const taskToBeSent = new TaskDTO(taskContents);

      const taskKey = taskToBeSent._id;

      await producer.send({
        topic,
        messages: [{
          key: String(taskKey),
          value: JSON.stringify(taskToBeSent)
        },
        ],
      });        
    }
    catch(error){
      console.error("Unable to send task to the Broker: ", error.message);
    }
    finally{
      await producer.disconnect();
    }
  } 
  catch (err){
    console.error("Unable to create Task Producer: ", err.message);
  }
}

module.exports =  { ProduceTask };