import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { AuthService } from '../../services/auth-service';
import { NotificationService } from '../../services/tools/notification-service';
import { ErroresFormulario } from '../../interfaces/usuarios.interfaces';
import { mensajeError } from '../../shared/mensaje-error';

@Component({
  selector: 'app-login-screen',
  imports: [...SHARED_IMPORTS],
  templateUrl: './login-screen.html',
  styleUrl: './login-screen.scss',
})
export class LoginScreen implements OnInit {
  public username: string = '';
  public password: string = '';
  public load: boolean = false;
  public errors: ErroresFormulario = {};

  // Tipo de campo para la contraseña
  public typeInput: 'password' | 'text' = 'password';

  private router: Router = inject(Router);
  private authService = inject(AuthService);
  private notificationService = inject(NotificationService);

  ngOnInit(): void {}

  public login(): void {
    this.errors = this.authService.validarLogin(this.username, this.password);

    if (Object.keys(this.errors).length > 0) {
      return;
    }

    this.load = true;

    this.authService.login(this.username, this.password).subscribe({
      next: (response) => {
        this.authService.saveUserData(response);
        this.router.navigate(['home']);
        this.load = false;
      },
      error: (error) => {
        this.load = false;
        const mensaje = mensajeError(error, 'Credenciales inválidas. Por favor, inténtalo de nuevo.');
        this.notificationService.error(mensaje);
        this.errors.general = mensaje;
      }
    });
  }

  // Función para mostrar y ocultar la contraseña
  public showPassword(): void {
    this.typeInput = this.typeInput === 'password' ? 'text' : 'password';
  }

  public registrar(): void {
    this.router.navigate(['/registro-usuarios']);
  }

  public olvideContrasena(): void {}
}
