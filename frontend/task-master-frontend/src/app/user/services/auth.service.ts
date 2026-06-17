import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { UserDTO } from '../models/UserDTO';
import { Observable, tap } from 'rxjs';

export interface AuthResponse {
  token: string;
  user: UserDTO;
}
@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = 'http://localhost:3000/Api/Auth';
  
  constructor(private http: HttpClient) {}

  public getAllUsers(): Observable<UserDTO[]> {
    return this.http.get<UserDTO[]>(this.apiUrl.concat('/GetAllUsers'));
  }

  public registerUser(username: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(this.apiUrl.concat('/RegisterUser'),{ username, password}).pipe(
      tap((res) => this.saveSession(res))
    );
  }

  public loginUser(username: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(this.apiUrl.concat('/LoginUser'),{ username, password}).pipe(
      tap((res) => this.saveSession(res))
    );
  }

  public logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');  
  }

  public getToken(): string | null {
    return localStorage.getItem('token');
  }

  public getUser(): UserDTO | null {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  }

  public isLoggedIn(): boolean {
    const token = this.getToken();

    if(!token) return false;

    try{
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp * 1000 > Date.now();
    }
    catch(error){
      console.log(error);
      return false;
    }
  }

  private saveSession(res: AuthResponse): void {
    localStorage.setItem('token', res.token);
    localStorage.setItem('user', JSON.stringify(res.user));
  }  
}