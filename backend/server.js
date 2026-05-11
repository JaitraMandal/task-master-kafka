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
const projectRouter = require('./routes/projectRouter')

//rabbit mq consumer
const { ConsumeMessage } = require('./rabbitMQ/mailConsumer');
const { ConsumeTaskMessage } = require("./rabbitMQ/taskConsumer");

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

server.listen(PORT, async () =>{
  console.log(`Server started successfully on ${PORT}`);

  try{
    ConsumeMessage();
    ConsumeTaskMessage();
  }
  catch(err){
    console.error('❌ RabbitMQ consumer failed to start:', err);
    process.exit(1); // crash early if RabbitMQ is unreachable
  }
});