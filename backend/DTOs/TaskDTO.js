const TaskStateEnum = require("../constants/TaskEnum");
const UserDTO = require("./UserDTO");

class TaskDTO {
  constructor(obj) {
    this.obj = obj ?? null; 
    this._id = obj?._id ?? -1;
    this.name = obj?.name ?? "";
    this.user = new UserDTO(obj?.user) ?? new UserDTO();
    this.description = obj?.description ?? "";
    this.state = obj?.state ?? TaskStateEnum.Created;
    this.deadline = obj?.deadline ?? new Date();  
  }
}

module.exports = TaskDTO;
