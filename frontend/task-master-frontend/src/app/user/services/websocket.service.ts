import { Injectable, NgZone } from '@angular/core';
import { Observable, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class WebsocketService {
  private socket: WebSocket;
  private messages$ = new Subject<any>();

  constructor(private zone: NgZone) {
    this.socket = new WebSocket('ws://localhost:3000');

    this.socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      this.zone.run(() => this.messages$.next(data));
    };

    this.socket.onerror = (err) => console.error('WebSocket error:', err);
    this.socket.onclose = () => console.warn('WebSocket closed');
  }

  public getMessages(): Observable<any> {
    return this.messages$.asObservable();
  }
}