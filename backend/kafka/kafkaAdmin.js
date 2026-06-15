const { Kafka } = require("kafkajs") ;

async function CreateAdmin(brokers, topics, waitForLeaders = true, connectionTimeout = 3000, requestTimeout = 30000, clientId = "topic-admin") {
  
  const kafka = new Kafka({
    clientId: clientId,
    brokers: brokers,
    connectionTimeout: connectionTimeout, 
    requestTimeout: requestTimeout  
  });

  const admin = kafka.admin();

  try {
    await admin.connect();
    const result = await admin.createTopics({ topics: topics, waitForLeaders: waitForLeaders });
    result
      ? console.log("Topics created successfully.")
      : console.log("Topics already exist, skipping.");
  } catch (err) {
    console.error("Kafka admin error:", err.message);
    throw err;
  } finally {
    await admin.disconnect();
  }
};

module.exports = { CreateAdmin  } ;