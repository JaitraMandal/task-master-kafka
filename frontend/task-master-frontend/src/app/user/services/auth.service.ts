import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { UserDTO } from '../models/UserDTO';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = 'http://localhost:3000/Api/Auth';
  
  constructor(private http: HttpClient) {}

  public getAllUsers(): Observable<UserDTO[]> {
      return this.http.get<UserDTO[]>(this.apiUrl.concat('/GetAllUsers'));
    }
  
}