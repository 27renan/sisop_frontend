import { Injectable } from '@angular/core';
import { API_CONFIG } from '../config/api.config';
import { HttpClient } from '@angular/common/http';
import { Usuario } from '../models/usuario';
import { BehaviorSubject, Observable } from 'rxjs';
import { editUser } from '../models/editUser';
import { updatePassword } from '../models/updatePassword';

@Injectable({
  providedIn: 'root',
})
export class DetailsService {
  // Cria o canal de notificação
  private userUpdatedSource = new BehaviorSubject<boolean>(false);

  // Expõe como Observable para o Header "escutar"
  userUpdated = this.userUpdatedSource.asObservable();

  constructor(private http: HttpClient) {}

  // Carregar os dados do usuarios
  detailsUser(): Observable<Usuario> {
    return this.http.get<Usuario>(`${API_CONFIG.baseUrl}/me`);
  }

  // Atualizar os dados do usuário
  updateUser(usuario: editUser): Observable<Usuario> {
    return this.http.put<Usuario>(`${API_CONFIG.baseUrl}/user/edit/${usuario.id}`, usuario);
  }

  // Atualiza a senha do usuario
  updatePassword(updatePassword: updatePassword): Observable<updatePassword> {
    return this.http.put<updatePassword>(
      `${API_CONFIG.baseUrl}/user/update/password/${updatePassword.id}`,
      updatePassword,
    );
  }

  // Método que o Perfil vai chamar para avisar que houve mudança
  notifyUserUpdated(): void {
    this.userUpdatedSource.next(true);
  }
}
