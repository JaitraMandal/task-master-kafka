//importing the built in dependencies
require('dotenv').config();
const express  = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

//importing the user defined dependences
const connectDB = require('./db');
const authRouter = require('./routes/authRouter');
const taskRouter = require('./routes/taskRouter');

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


app.listen(PORT, () =>{
  console.log(`Server started successfully on ${PORT}`);
});