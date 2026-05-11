const TaskStateEnum = require("../constants/TaskEnum");
const ProjectDTO = require("./ProjectDTO");
const UserDTO = require("./UserDTO");

class TaskDTO {
  constructor(obj) {
    this._id = obj?._id ?? -1;
    this.name = obj?.name ?? "";
    this.user = new UserDTO(obj?.user) ?? new UserDTO();
    this.project = new ProjectDTO(obj?.project) ?? new ProjectDTO();
    this.description = obj?.description ?? "";
    this.state = obj?.state ?? TaskStateEnum.Created;
    this.deadline = obj?.deadline ?? new Date();  
  }
}

module.exports = TaskDTO;
