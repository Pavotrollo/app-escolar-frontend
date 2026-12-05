import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ErrorsService } from './tools/errors-service';
import { ValidatorService } from './tools/validator-service';
import {
  AlumnoApi,
  DatosAlumno,
  ErroresFormulario
} from '../interfaces/usuarios.interfaces';
import { environment } from '../../environments/environment';
import { calcularEdadLocal } from './tools/form-utils';

@Injectable({
  providedIn: 'root',
})
export class AlumnosService {
  private http = inject(HttpClient);
  private validatorService = inject(ValidatorService);
  private errorService = inject(ErrorsService);

  // Método para calcular la edad a partir de la fecha de nacimiento
  public calcularEdad(fechaNacimiento: string): number {
    return calcularEdadLocal(fechaNacimiento);
  }

  // Esquema inicial para el formulario de alumnos
  public esquemaAlumno(): DatosAlumno {
    return {
      rol: 'alumno',
      matricula: '',
      first_name: '',
      last_name: '',
      email: '',
      password: '',
      confirmar_password: '',
      fecha_nacimiento: '',
      curp: '',
      rfc: '',
      edad: null,
      telefono: '',
      ocupacion: '',
      carrera: ''
    };
  }

  // Valida los datos del formulario de alumnos
  public validarAlumno(data: DatosAlumno, editar: boolean): ErroresFormulario {
    const error: ErroresFormulario = {};

    if (!this.validatorService.required(data['matricula'])) {
      error['matricula'] = this.errorService.required;
    } else if (!/^\d+$/.test(String(data['matricula']).trim())) {
      error['matricula'] = this.errorService.numeric;
    }

    if (!this.validatorService.required(data['first_name'])) {
      error['first_name'] = this.errorService.required;
    } else if (!/^[A-Za-zÑñáéíóúÁÉÍÓÚÜü ]+$/.test(String(data['first_name']).trim())) {
      error['first_name'] = 'Solo se aceptan letras y espacios';
    }

    if (!this.validatorService.required(data['last_name'])) {
      error['last_name'] = this.errorService.required;
    } else if (!/^[A-Za-zÑñáéíóúÁÉÍÓÚÜü ]+$/.test(String(data['last_name']).trim())) {
      error['last_name'] = 'Solo se aceptan letras y espacios';
    }

    if (!this.validatorService.required(data['email'])) {
      error['email'] = this.errorService.required;
    } else if (!this.validatorService.max(String(data['email']).trim(), 40)) {
      error['email'] = this.errorService.max(40);
    } else if (!this.validatorService.email(String(data['email']).trim())) {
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

    if (!this.validatorService.required(data['fecha_nacimiento'])) {
      error['fecha_nacimiento'] = this.errorService.required;
    } else if (!this.validatorService.date(String(data['fecha_nacimiento']).trim())) {
      error['fecha_nacimiento'] = this.errorService.betweenDate;
    }

    if (!this.validatorService.required(data['curp'])) {
      error['curp'] = this.errorService.required;
    } else {
      const curp = String(data['curp']).trim();
      if (!this.validatorService.min(curp, 18)) {
        error['curp'] = this.errorService.min(18);
      } else if (!this.validatorService.max(curp, 18)) {
        error['curp'] = this.errorService.max(18);
      } else if (!/^[A-Za-z0-9]+$/.test(curp)) {
        error['curp'] = 'La CURP solo debe contener caracteres alfanuméricos';
      }
    }

    if (!this.validatorService.required(data['rfc'])) {
      error['rfc'] = this.errorService.required;
    } else {
      const rfc = String(data['rfc']).trim();
      if (!this.validatorService.min(rfc, 12)) {
        error['rfc'] = this.errorService.min(12);
      } else if (!this.validatorService.max(rfc, 13)) {
        error['rfc'] = this.errorService.max(13);
      } else if (!/^[A-Za-z0-9Ññ&]+$/.test(rfc)) {
        error['rfc'] = 'El RFC solo debe contener caracteres alfanuméricos';
      }
    }

    if (!this.validatorService.required(data['edad'])) {
      error['edad'] = this.errorService.required;
    } else if (!this.validatorService.numeric(data['edad'])) {
      error['edad'] = 'El formato es solo números';
    } else if (Number(data['edad']) < 18) {
      error['edad'] = 'La edad debe ser mayor o igual a 18';
    }

    if (!this.validatorService.required(data['telefono'])) {
      error['telefono'] = this.errorService.required;
    } else if (String(data['telefono']).replace(/\D/g, '').length !== 10) {
      error['telefono'] = 'El teléfono debe tener 10 dígitos';
    }

    if (!this.validatorService.required(data['ocupacion'])) {
      error['ocupacion'] = this.errorService.required;
    }

    return error;
  }

  // ==========================================
  // Métodos CRUD y peticiones HTTP (Observables)
  // El token de sesión lo agrega automáticamente authInterceptor
  // ==========================================

  public registrarAlumno(data: DatosAlumno): Observable<unknown> {
    return this.http.post<unknown>(`${environment.url_api}/alumnos/`, data);
  }

  public obtenerListaAlumnos(): Observable<AlumnoApi[]> {
    return this.http.get<AlumnoApi[]>(`${environment.url_api}/lista-alumnos/`);
  }

  // Obtiene un alumno por el id de su registro (GET /alumnos/?id=)
  public obtenerAlumnoPorID(id: number): Observable<AlumnoApi> {
    return this.http.get<AlumnoApi>(`${environment.url_api}/alumnos/`, { params: { id } });
  }

  // Convierte la respuesta del backend al modelo del formulario
  public alumnoAFormulario(alumno: AlumnoApi): DatosAlumno {
    const fecha =
      typeof alumno.fecha_nacimiento === 'string' && alumno.fecha_nacimiento.includes('T')
        ? alumno.fecha_nacimiento.split('T')[0]
        : alumno.fecha_nacimiento ?? '';
    return {
      id: alumno.id,
      rol: 'alumno',
      matricula: alumno.matricula,
      first_name: alumno.user.first_name,
      last_name: alumno.user.last_name,
      email: alumno.user.email,
      password: '',
      confirmar_password: '',
      fecha_nacimiento: fecha,
      curp: alumno.curp,
      rfc: alumno.rfc,
      edad: alumno.edad,
      telefono: alumno.telefono,
      ocupacion: alumno.ocupacion,
      carrera: (alumno as AlumnoApi & { carrera?: string }).carrera ?? ''
    };
  }

  public actualizarAlumno(data: DatosAlumno): Observable<unknown> {
    const { password, confirmar_password, ...datos } = data;
    return this.http.put<unknown>(`${environment.url_api}/alumnos/`, datos);
  }

  public eliminarAlumno(id: number): Observable<unknown> {
    return this.http.delete<unknown>(`${environment.url_api}/alumnos/`, { params: { id } });
  }
}
