const { Kafka } = require("kafkajs");
const MailInfoDTO = require("../DTOs/MailInfoDTO");
const nodemailer = require("nodemailer");
const { randomInt } = require("crypto");

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.ADMIN_MAIL,
    pass: process.env.ADMIN_PWD,
  },
});

async function ConsumeMail(brokers, topic, fromBeginning = true, connectionTimeout = 3000, requestTimeout = 30000, clientId = "mail-consumer", consumerGroupId = "mail-consumer-group") {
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
          const ticketId = randomInt(0, 100000000);

          const mailObj = new MailInfoDTO(JSON.parse(message.value.toString()));

          if (mailObj.email.length != 0 && mailObj.firstName.length != 0) {
            const mailToBeSent = {
              from: "jaitramandal19@gmail.com",
              to: mailObj.email,
              subject: `Ticket generated: ${ticketId}.`,
              text: `Hey ${mailObj.firstName}! 
  
              We hear you. Rest assured we are looking into your issue! 
                  
              Have a good one!
                
              Warm regards.
                
              Team TaskMaster`,
             };

            transporter.sendMail(mailToBeSent, (error, info) => {
              if (error)              
                console.log(error);             
            });
          }
        },
      });      
    }
    catch(error){
      console.error("Unable consume mail from the Broker: ", error.message);
    }    
  } catch (err) {
    console.error("Unable to create Mail Consumer: ", err.message);
  }
}

module.exports = { ConsumeMail };