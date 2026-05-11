const ProjectDTO = require("./ProjectDTO");

class UserDTO {
  constructor(obj) {    
    this._id = obj?._id ?? - 1;
    this.username = obj?.username ?? "";
    this.password = obj?.password ?? "";
    this.projects = obj?.projects?.map(project => new ProjectDTO(project)) ?? [];
  }
}

module.exports = UserDTO;