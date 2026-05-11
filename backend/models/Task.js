const mongoose = require('mongoose');
const TaskStateEnum = require('../constants/TaskEnum');

const TaskSchema = new mongoose.Schema({
  _id: mongoose.SchemaTypes.ObjectId,
  name: String,
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project'
  },
  description: String,
  state: {
    type: Number,
    enum: Object.values(TaskStateEnum).filter(v => typeof v === 'number'),
    required: true,
    default: TaskStateEnum.Created
  },
  deadline: Date,
});

const Task = mongoose.model('Task', TaskSchema);

module.exports = Task;