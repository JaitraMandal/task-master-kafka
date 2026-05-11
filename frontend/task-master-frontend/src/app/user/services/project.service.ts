import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { ProjectDTO } from '../models/ProjectDTO';

@Injectable({
  providedIn: 'root'
})
export class ProjectService {
  private apiUrl = 'http://localhost:3000/Api/Project';

  constructor(
    private http: HttpClient,
  ) { }

  public getAllProjects(): Observable<ProjectDTO[]> {
    return this.http.get<ProjectDTO[]>(this.apiUrl.concat('/GetAllProjects'));
  }

  public addProject(newProject: ProjectDTO): Observable<ProjectDTO> {
    return this.http.post<ProjectDTO>(this.apiUrl.concat('/AddProject'), {newProject});
  }

  public modifyProject(editedProject: ProjectDTO): Observable<ProjectDTO> {
    return this.http.post<ProjectDTO>(this.apiUrl.concat('/ModifyProject'), {editedProject});
  }

  public deleteProjectByProjectId(ProjectId: number): Observable<boolean> {
    return this.http.post<boolean>(this.apiUrl.concat('/DeleteProjectByProjectId'), {ProjectId});
  }
}
