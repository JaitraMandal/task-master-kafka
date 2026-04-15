import { TaskDTO } from "./TaskDTO";

export class UserDTO {
  _id: number;
  username: string; 
  password: string
  
  constructor(obj?: any) {
    obj = obj || {};
    this._id = obj?._id || -1;
    this.username = obj?.username || "";
    this.password = obj?.password || "";
  }
}
