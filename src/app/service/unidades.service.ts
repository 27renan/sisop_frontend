import { Injectable } from '@angular/core';
import { API_CONFIG } from '../config/api.config';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class UnidadesService {
  constructor(private http: HttpClient) {}

  getUnidades(): Observable<any> {
    return this.http.get<any>(`${API_CONFIG.baseUrl}/unidades`);
  }
}
