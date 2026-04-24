import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { MailInfoDTO } from '../../user/models/MailInfoDTO';

@Injectable({
  providedIn: 'root'
})
export class MailService {
  private apiUrl = 'http://localhost:3000/Api/Mail';

  constructor(private http: HttpClient) { }

  public sendMessage(mailInfo: MailInfoDTO): Observable<boolean> {
    return this.http.post<boolean>(this.apiUrl.concat('/SendMessage'), {mailInfo});
  }
}
