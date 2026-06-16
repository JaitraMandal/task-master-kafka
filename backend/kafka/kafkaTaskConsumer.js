const { Kafka } = require("kafkajs");
const { broadcast } = require("../websocket/websocket")
const TaskDTO = require("../DTOs/TaskDTO");

async function ConsumeTask(brokers, topic, fromBeginning = true, connectionTimeout = 3000, requestTimeout = 30000, clientId = "task-consumer", consumerGroupId = "task-consumer-group") {
  try {
    const kafka = new Kafka({
      clientId: clientId,
      brokers: brokers,
      connectionTimeout: connectionTimeout,
      requestTimeout: requestTimeout
    });

    const consumer = kafka.consumer({ groupId: consumerGroupId });

    try{
      await consumer.connect();

      await consumer.subscribe({ 
        topic: topic.topic, 
        fromBeginning: fromBeginning
      });

      await consumer.run({
        eachMessage: async ({ partition, message }) => {       

          const taskObj = new TaskDTO(JSON.parse(message.value.toString()));

          broadcast(taskObj);
        },
      });      
    }
    catch(error){
      console.error("Unable consume task from the Broker: ", error.message);
    }    
  } catch (err) {
    console.error("Unable to create Task Consumer: ", err.message);
  }
}

module.exports = { ConsumeTask };