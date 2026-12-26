const { default: mongoose } = require("mongoose");
const Task = require("../models/Task");
const User = require("../models/User");

const TaskDTO = require("../DTOs/TaskDTO");

const { ProduceTask } = require('../kafka/kafkaTaskProducer')

const brokers = [process.env.KAFKA_BROKER_URL];
const topic = "task-events";

exports.GetAllTasks = async (req, res) => {
  try {
    const allTasks = await Task.find().populate("user").populate("project");
    res.status(200).json(allTasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.AddTask = async (req, res) => {
  try {
    let newTask = req.body.newTask; 

    if (typeof newTask.user === "object") {
      newTask.user = newTask.user._id || newTask.user.id; 
    }   

    if (typeof newTask.project === " project"){
      newTask.project = newTask.project._id || newTask.project.id;
    }
    
    const newTaskToCreate = new Task({
      _id: new mongoose.Types.ObjectId(),
      name: newTask.name,
      user: newTask.user,
      project: newTask.project,
      description: newTask.description,
      state: newTask.state,
      deadline: newTask.deadline,
    });

    await newTaskToCreate.save();   
    ProduceTask(brokers, topic, newTaskToCreate);
    res.status(200).json(newTaskToCreate);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.ModifyTask = async (req, res) => {
  try {
    let idToModify = new mongoose.Types.ObjectId(req.body.editedTask._id);
    let taskToMoidfy = req.body.editedTask;

    if (typeof taskToMoidfy.user === "object") {
      taskToMoidfy.user = taskToMoidfy.user._id || taskToMoidfy.user.id; 
    }

    if (typeof taskToMoidfy.project === " project"){
      taskToMoidfy.project = taskToMoidfy.project._id || taskToMoidfy.project.id;
    }

    const modifiedTask = await Task.findByIdAndUpdate(
      idToModify,
      taskToMoidfy,
      { new: true },
    );

    if (!modifiedTask) res.status(404).json({ message: "Task not found!" });
    else {      
      ProduceTask(brokers, topic, modifiedTask);
      res.status(200).json(modifiedTask);
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.DeleteTaskByTaskId = async (req, res) => {
  try {
    let idTobeDeleted = new mongoose.Types.ObjectId(req.body.taskId);
    const taskToDelete = await Task.findById(idTobeDeleted);
    let taskToDeleteDTO = new TaskDTO(taskToDelete);
    if (taskToDelete == null) {
      return res.status(404).json(false);
    } else {
      await Task.deleteOne({ _id: idTobeDeleted }).then((deletedItem) => {        
        taskToDeleteDTO.description = "deleteThisOne";     
        ProduceTask(brokers, topic, taskToDeleteDTO);
        res.status(200).json(deletedItem != null);
      });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
