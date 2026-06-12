const { Kafka } = require("kafkajs");
const MailInfoDTO  = require('../DTOs/MailInfoDTO');

async function produceMail(brokers, topic, mailContents, connectionTimeout = 3000, requestTimeout = 30000, clientId = "mail-producer") {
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

      const mailToBeSent = new MailInfoDTO(mailContents);

      const mailKey = mailToBeSent.email;

      await producer.send({
        topic,
        messages: [{
          key: String(mailKey),
          value: JSON.stringify(mailToBeSent)
        },
        ],
      });

      console.log("Mail sent to the Broker:", mailToBeSent);
    }
    catch(error){
      console.error("Unable to send mail to the Broker: ", error.message);
    }
    finally{
      await producer.disconnect();
    }
  } 
  catch (err){
    console.error("Unable to create Mail Producer: ", err.message);
  }
}

module.exports =  { produceMail };