class UserDTO {
  constructor(obj) {    
    this._id = obj?._id ?? - 1;
    this.username = obj?.username ?? "";
    this.password = obj?.password ?? "";
  }
}

module.exports = UserDTO;
