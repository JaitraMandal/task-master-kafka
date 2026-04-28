const amqp = require("amqplib");
const nodemailer = require("nodemailer");
const { randomInt } = require("crypto");
const MailInfoDTO = require("../DTOs/MailInfoDTO");

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.ADMIN_MAIL,
    pass: process.env.ADMIN_PWD,
  },
});

async function ConsumeMessage() {
  try {
    const connection = await amqp.connect("amqp://localhost");
    const channel = await connection.createChannel();

    const exchangeName = "mail_exchange";
    const queueName = "mail_queue";

    const bindingKey = "mail.*"

    await channel.assertExchange(exchangeName, "topic", {durable : true});
    await channel.assertQueue(queueName, { durable: true });

    await channel.bindQueue(queueName, exchangeName, bindingKey);

    channel.consume(queueName, (message) => {
      if (message != null) {
        const ticketId = randomInt(0, 100000000);

        const mailObj = new MailInfoDTO(JSON.parse(message.content));

        if(mailObj.email.length != 0 && mailObj.firstName.length != 0){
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
            if(error){
              console.log(error);
              channel.nack(message);
            }
            else{
              channel.ack(message);
            }
          });
        }       
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}

module.exports = { ConsumeMessage };
