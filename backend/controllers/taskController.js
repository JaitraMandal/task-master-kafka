const { default: mongoose } = require('mongoose');
const Task = require('../models/Task');
const User = require('../models/User'); 

exports.GetAllTasks = async (req, res) => {
  try {
    const allTasks = await Task.find().populate('user');
    res.status(200).json(allTasks);
  } catch (error) {
    res.status(500).json({ message: error.message });   
  }
};

exports.DeleteTaskByTaskId = async (req, res) => {
  try {
    let idTobeDeleted = new mongoose.Types.ObjectId(req.body.taskId);
    let phoneToDelete = Task.findById(idTobeDeleted);
    if(phoneToDelete == null){
      return res.status(404).json(false);
    }
    else{
      await Task.deleteOne({ _id: idTobeDeleted }).then((deletedItem) =>{
        res.status(200).json(deletedItem != null);
      });
    }    
  } catch (error) {
    res.status(500).json({ message: error.message });   
  }
};