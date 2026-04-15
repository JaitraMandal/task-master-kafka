import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { TaskDTO } from '../models/TaskDTO';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private apiUrl = 'http://localhost:3000/Api/Task';

  constructor(
    private http: HttpClient,
  ) { }

  public getAllTasks(): Observable<TaskDTO[]> {
    return this.http.get<TaskDTO[]>(this.apiUrl.concat('/GetAllTasks'));
  }

  public addTask(newTask: TaskDTO): Observable<TaskDTO> {
    return this.http.post<TaskDTO>(this.apiUrl.concat('/AddTask'), {newTask});
  }

  public modifyTask(editedTask: TaskDTO): Observable<TaskDTO> {
    return this.http.post<TaskDTO>(this.apiUrl.concat('/ModifyTask'), {editedTask});
  }

  public deleteTaskByTaskId(taskId: number): Observable<boolean> {
    return this.http.post<boolean>(this.apiUrl.concat('/DeleteTaskByTaskId'), {taskId});
  }
}
