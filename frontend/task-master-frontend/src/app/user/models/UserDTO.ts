import { TaskDTO } from "./TaskDTO";

export class UserDTO {
  id: number;
  name: string; 
  tasks: TaskDTO[];

  constructor(obj?: any) {
    obj = obj || {};
    this.id = obj?.id || -1;
    this.name = obj?.name || '';
    this.tasks = obj?.tasks || [];
  }
}
