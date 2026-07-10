import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, tap } from 'rxjs';
import { NzNotificationService } from 'ng-zorro-antd/notification';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private url = "";
  private token_key = "token";
  constructor(
    private http: HttpClient,
    private notification:NzNotificationService
  ) { }
  
  login(credentials: { userName: string, password: string }): Observable<any>{
    return this.http.post(this.url, credentials).pipe(
      tap((res: any) => {
        if (res && res.access_token) {
          localStorage.setItem(this.token_key, res.access_token);
        }
      }),
      catchError((err) => {
        this.notification.error("Lỗi", err.message);
        throw err;
      })
    )
  }

  logout() {
    localStorage.removeItem(this.token_key);
    sessionStorage.clear();
  }
}
