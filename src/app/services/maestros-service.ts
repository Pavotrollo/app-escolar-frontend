import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ErrorsService } from './tools/errors-service';
import { ValidatorService } from './tools/validator-service';
import {
  DatosEnvioMaestro,
  ErroresFormulario,
  MaestroApi,
  RegistroMaestro
} from '../interfaces/usuarios.interfaces';
import { environment } from '../../environments/environment';
import { parsearFecha } from '../shared/utils-formulario';

@Injectable({
  providedIn: 'root',
})
export class MaestrosService {
  private http = inject(HttpClient);
  private validatorService = inject(ValidatorService);
  private errorService = inject(ErrorsService);

  // Esquema inicial para el formulario de maestros
  public esquemaMaestro(): RegistroMaestro {
    return {
      rol: 'maestro',
      id_trabajador: '',
      first_name: '',
      last_name: '',
      email: '',
      password: '',
      confirmar_password: '',
      fecha_nacimiento: null,
      telefono: '',
      rfc: '',
      cubiculo: '',
      area_investigacion: '',
      materias_array: []
    };
  }

  // Valida los datos del formulario de maestros
  public validarMaestro(data: RegistroMaestro, editar: boolean): ErroresFormulario {
    const error: ErroresFormulario = {};

    if (!this.validatorService.required(data['id_trabajador'])) {
      error['id_trabajador'] = this.errorService.required;
    }

    if (!this.validatorService.required(data['first_name'])) {
      error['first_name'] = this.errorService.required;
    }

    if (!this.validatorService.required(data['last_name'])) {
      error['last_name'] = this.errorService.required;
    }

    if (!this.validatorService.required(data['email'])) {
      error['email'] = this.errorService.required;
    } else if (!this.validatorService.max(data['email'], 40)) {
      error['email'] = this.errorService.max(40);
    } else if (!this.validatorService.email(data['email'])) {
      error['email'] = this.errorService.email;
    }

    if (!editar) {
      if (!this.validatorService.required(data['password'])) {
        error['password'] = this.errorService.required;
      }

      if (!this.validatorService.required(data['confirmar_password'])) {
        error['confirmar_password'] = this.errorService.required;
      } else if (data['password'] !== data['confirmar_password']) {
        error['confirmar_password'] = 'Las contraseñas no coinciden';
      }
    }

    if (!data['fecha_nacimiento'] || isNaN(data['fecha_nacimiento'].getTime())) {
      error['fecha_nacimiento'] = this.errorService.required;
    }

    if (!this.validatorService.required(data['telefono'])) {
      error['telefono'] = this.errorService.required;
    }

    if (!this.validatorService.required(data['rfc'])) {
      error['rfc'] = this.errorService.required;
    } else if (!this.validatorService.min(data['rfc'], 12)) {
      error['rfc'] = this.errorService.min(12);
    } else if (!this.validatorService.max(data['rfc'], 13)) {
      error['rfc'] = this.errorService.max(13);
    }

    if (!this.validatorService.required(data['cubiculo'])) {
      error['cubiculo'] = this.errorService.required;
    }

    if (!this.validatorService.required(data['area_investigacion'])) {
      error['area_investigacion'] = this.errorService.required;
    }

    if (!data['materias_array'] || data['materias_array'].length === 0) {
      error['materias_array'] = 'Debes seleccionar al menos una materia';
    }

    return error;
  }

  // ==========================================
  // Métodos CRUD y peticiones HTTP (Observables)
  // El token de sesión lo agrega automáticamente authInterceptor
  // ==========================================

  public registrarMaestro(data: DatosEnvioMaestro): Observable<unknown> {
    return this.http.post<unknown>(`${environment.url_api}/maestros/`, data);
  }

  public obtenerListaMaestros(): Observable<MaestroApi[]> {
    return this.http.get<MaestroApi[]>(`${environment.url_api}/lista-maestros/`);
  }

  // Obtiene un maestro por el id de su registro (GET /maestros/?id=)
  public obtenerMaestroPorID(id: number): Observable<MaestroApi> {
    return this.http.get<MaestroApi>(`${environment.url_api}/maestros/`, { params: { id } });
  }

  // Convierte la respuesta del backend (datos del usuario anidados en "user") al modelo del formulario
  public maestroAFormulario(maestro: MaestroApi): RegistroMaestro {
    return {
      id: maestro.id,
      rol: 'maestro',
      id_trabajador: maestro.id_trabajador,
      first_name: maestro.user.first_name,
      last_name: maestro.user.last_name,
      email: maestro.user.email,
      password: '',
      confirmar_password: '',
      fecha_nacimiento: parsearFecha(maestro.fecha_nacimiento),
      telefono: maestro.telefono,
      rfc: maestro.rfc,
      cubiculo: maestro.cubiculo,
      area_investigacion: maestro.area_investigacion,
      materias_array: [...(maestro.materias_array ?? [])]
    };
  }

  // Actualiza un maestro (PUT /maestros/); el id del registro viaja en el cuerpo y la contraseña no se modifica
  public actualizarMaestro(data: DatosEnvioMaestro): Observable<unknown> {
    const { password, confirmar_password, ...datos } = data;
    return this.http.put<unknown>(`${environment.url_api}/maestros/`, datos);
  }

  // Elimina por completo al maestro (DELETE /maestros/?id=)
  public eliminarMaestro(id: number): Observable<unknown> {
    return this.http.delete<unknown>(`${environment.url_api}/maestros/`, { params: { id } });
  }
}
