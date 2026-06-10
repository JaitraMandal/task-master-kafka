const { Kafka } = require("kafkajs") ;

async function CreateAdmin(brokers, topics, waitForLeaders = true, connectionTimeout = 3000, requestTimeout = 25000, clientId = "topic-admin") {
  
  const kafka = new Kafka({
    clientId: clientId,
    brokers: brokers,
    connectionTimeout: connectionTimeout, 
    requestTimeout: requestTimeout,  
  });

  const admin = kafka.admin();
  await admin.connect();

  await admin.createTopics({
    topics: topics,
    waitForLeaders: waitForLeaders,
  }).then(result => {
    result
      ? console.log("Topics created successfully.")
      : console.log("Topics already exist, skipping.");
    });
  
  await admin.disconnect();
};

module.exports = { CreateAdmin  } ;