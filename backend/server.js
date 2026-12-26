//importing the built in dependencies
require('dotenv').config();
const express  = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const http = require('http');

//importing the user defined dependences
const connectDB = require('./db');
const authRouter = require('./routes/authRouter');
const taskRouter = require('./routes/taskRouter');
const mailRouter = require('./routes/mailRouter');
const projectRouter = require('./routes/projectRouter');

const { CreateAdmin } = require('./kafka/kafkaAdmin');
const { ConsumeMail } = require('./kafka/kafkaMailConsumer');
const { ConsumeTask } = require('./kafka/kafkaTaskConsumer');

const { initWebSocketServer } = require("./websocket/websocket");

//making the app and defining the port to be used
const app = express();
const PORT = process.env.PORT || 3000;

//using the built in dependencies
app.use(cors());
app.use(express.json());
app.use(bodyParser.json());

//connecting to mongoDb database
connectDB();

//using the user defined dependencies
app.use("/Api/Auth", authRouter);
app.use("/Api/Task", taskRouter);
app.use("/Api/Mail", mailRouter);
app.use("/Api/Project", projectRouter);

const server = http.createServer(app);

initWebSocketServer(server);

server.listen(PORT, async () => {
  console.log(`Server started successfully on ${PORT}`);

  try {       
    let brokers = [process.env.KAFKA_BROKER_URL];
    let topics = [
      {
        topic: "mail-events",
        numPartitions: 1,
        replicationFactor: 1,
      },
      {
        topic: "task-events",
        numPartitions: 1,
        replicationFactor: 1,
      },
    ];   

    await CreateAdmin(brokers, topics);  

    ConsumeMail(brokers, topics[0]);
    ConsumeTask(brokers, topics[1]);

  } catch (err) {
    console.error(err);
    process.exit(1); // crash early if Kafka is unreachable
  }
});