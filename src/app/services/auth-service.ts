import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { CookieService } from 'ngx-cookie-service';
import { catchError, Observable, of } from 'rxjs';
import { ErrorsService } from './tools/errors-service';
import { ValidatorService } from './tools/validator-service';
import { environment } from '../../environments/environment';
import { ErroresFormulario, RespuestaLogin } from '../interfaces/usuarios.interfaces';

// Estas son variables para las cookies
const session_cookie_name = 'sistema-escolar-token';
const user_email_cookie_name = 'sistema-escolar-email';
const user_id_cookie_name = 'sistema-escolar-user_id';
const user_complete_name_cookie_name = 'sistema-escolar-user_complete_name';
const role_name_cookie_name = 'sistema-escolar-role_name';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private cookieService = inject(CookieService);
  private http = inject(HttpClient);
  private validatorService = inject(ValidatorService);
  private errorService = inject(ErrorsService);

  public validarLogin(username: string, password: string): ErroresFormulario {
    const data = {
      username,
      password
    };
    const error: ErroresFormulario = {};

    if (!this.validatorService.required(data['username'])) {
      error['username'] = this.errorService.required;
    } else if (!this.validatorService.max(data['username'], 40)) {
      error['username'] = this.errorService.max(40);
    } else if (!this.validatorService.email(data['username'])) {
      error['username'] = this.errorService.email;
    }

    if (!this.validatorService.required(data['password'])) {
      error['password'] = this.errorService.required;
    }

    return error;
  }

  // Enviar la solicitud de login al servidor
  public login(username: string, password: string): Observable<RespuestaLogin> {
    const data = {
      username,
      password
    };
    const jsonHeaders = { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) };
    return this.http.post<RespuestaLogin>(`${environment.url_api}/login/`, data, jsonHeaders);
  }

  // Valida contra el backend el token guardado en la cookie, antes de la primera navegación.
  // Si el backend lo rechaza (401/403), el interceptor borra las cookies y el guard manda al login.
  // Otros errores (red caída, 5xx) no cierran la sesión para no expulsar al usuario por fallos transitorios.
  public verificarSesionInicial(): Observable<unknown> {
    if (!this.getSessionToken()?.trim()) {
      return of(null);
    }
    return this.http.get(`${environment.url_api}/verificar-sesion/`).pipe(
      catchError(() => of(null))
    );
  }

  // Cerrar sesión (el interceptor agrega el token automáticamente)
  public logout(): Observable<unknown> {
    return this.http.get<unknown>(`${environment.url_api}/logout/`);
  }

  // Obtener el valor de una cookie por su clave
  public getCookieValue(key: string): string {
    return this.cookieService.get(key);
  }

  // Guardar el valor de una cookie con las opciones de seguridad según el protocolo (HTTP o HTTPS)
  public saveCookieValue(key: string, value: string): void {
    const secure = environment.url_api.indexOf('https') !== -1;
    this.cookieService.set(key, value, undefined, '/', undefined, secure, secure ? 'None' : 'Lax');
  }

  // Obtener el token de sesión del usuario desde la cookie correspondiente
  public getSessionToken(): string {
    return this.cookieService.get(session_cookie_name);
  }

  // Guardar los datos del usuario en cookies (soporta respuesta plana o anidada en 'user')
  public saveUserData(user_data: RespuestaLogin): void {
    const id = String(user_data.id ?? user_data.user?.id ?? '');
    const email = user_data.email ?? user_data.user?.email ?? '';
    const first_name = user_data.first_name ?? user_data.user?.first_name ?? '';
    const last_name = user_data.last_name ?? user_data.user?.last_name ?? '';
    const name = `${first_name} ${last_name}`.trim();

    this.saveCookieValue(user_id_cookie_name, id);
    this.saveCookieValue(user_email_cookie_name, email);
    this.saveCookieValue(user_complete_name_cookie_name, name);
    this.saveCookieValue(session_cookie_name, user_data.token);
    this.saveCookieValue(role_name_cookie_name, user_data.rol);
  }

  // Eliminar todas las cookies del usuario
  public destroyUser(): void {
    this.cookieService.deleteAll('/');
    this.cookieService.deleteAll();
  }

  // Obtener el email del usuario
  public getUserEmail(): string {
    return this.cookieService.get(user_email_cookie_name);
  }

  // Obtener el nombre completo del usuario
  public getUserCompleteName(): string {
    return this.cookieService.get(user_complete_name_cookie_name);
  }

  // Actualiza el nombre que se muestra de la sesión cuando el usuario edita su propio perfil
  public actualizarNombreSesion(first_name: string, last_name: string): void {
    this.saveCookieValue(user_complete_name_cookie_name, `${first_name} ${last_name}`.trim());
  }

  // Obtener el id del usuario
  public getUserId(): string {
    return this.cookieService.get(user_id_cookie_name);
  }

  // Obtener el rol del usuario
  public getUserRole(): string {
    return this.cookieService.get(role_name_cookie_name);
  }

  // ---- Role helpers (fuente única de verdad para toda la app) ----

  isAdmin(): boolean {
    return this.getUserRole() === 'administrador';
  }

  isTeacher(): boolean {
    return this.getUserRole() === 'maestro';
  }

  isStudent(): boolean {
    return this.getUserRole() === 'alumno';
  }

  canSeeAdminItems(): boolean {
    return this.isAdmin();
  }

  canSeeTeacherItems(): boolean {
    return this.isAdmin() || this.isTeacher();
  }

  canSeeStudentItems(): boolean {
    return this.isAdmin() || this.isTeacher() || this.isStudent();
  }

  canSeeHomeItem(): boolean {
    return this.isAdmin() || this.isTeacher() || this.isStudent();
  }

  canSeeRegisterItem(): boolean {
    return this.isAdmin() || this.isTeacher();
  }

  // Las gráficas son estadísticas del sistema: solo administradores y maestros
  canSeeGraphsItem(): boolean {
    return this.isAdmin() || this.isTeacher();
  }
}
