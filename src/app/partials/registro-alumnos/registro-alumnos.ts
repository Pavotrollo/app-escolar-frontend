import { Component, inject, Input, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { DateAdapter, MAT_DATE_LOCALE, provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerInputEvent } from '@angular/material/datepicker';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { AlumnosService } from '../../services/alumnos-service';
import { AuthService } from '../../services/auth-service';
import { NotificationService } from '../../services/tools/notification-service';
import { DatosAlumno, ErroresFormulario } from '../../interfaces/usuarios.interfaces';
import { AdaptadorFechaEs, FORMATOS_FECHA_ES } from '../../shared/adaptador-fecha-es';
import { mensajeError } from '../../shared/mensaje-error';
import { formatearFecha, parsearFecha, soloLetras } from '../../shared/utils-formulario';
import { permitirSoloNumeros } from '../../services/tools/form-utils';

@Component({
  selector: 'app-registro-alumnos',
  imports: [...SHARED_IMPORTS],
  providers: [
    provideNativeDateAdapter(FORMATOS_FECHA_ES),
    { provide: DateAdapter, useClass: AdaptadorFechaEs },
    { provide: MAT_DATE_LOCALE, useValue: 'es-MX' },
  ],
  templateUrl: './registro-alumnos.html',
  styleUrl: './registro-alumnos.scss',
})
export class RegistroAlumnos implements OnInit {
  @Input() rol: string = '';
  @Input() editar: boolean = false;
  @Input() idUser: number = 0;

  private location = inject(Location);
  private alumnosService = inject(AlumnosService);
  private authService = inject(AuthService);
  private notificationService = inject(NotificationService);

  public alumno: DatosAlumno = this.alumnosService.esquemaAlumno();
  public fechaNacimientoDate: Date | null = null;
  public errors: ErroresFormulario = {};
  public enviando: boolean = false;
  public cargando: boolean = false;
  public maxDate: Date = new Date();

  // Variables para el campo de contraseña
  public hide_1: boolean = false;
  public hide_2: boolean = false;
  public inputType_1: string = 'password';
  public inputType_2: string = 'password';

  public soloLetras = soloLetras;

  ngOnInit(): void {
    this.alumno.rol = this.rol || 'alumno';
    if (this.editar && this.idUser) {
      this.cargarAlumno();
    }
  }

  public regresar(): void {
    this.location.back();
  }

  public changeFecha(event: MatDatepickerInputEvent<Date>): void {
    this.fechaNacimientoDate = event.value;
    this.alumno.fecha_nacimiento = event.value ? formatearFecha(event.value) : '';
    if (this.alumno.fecha_nacimiento) {
      this.alumno.edad = this.alumnosService.calcularEdad(this.alumno.fecha_nacimiento);
    } else {
      this.alumno.edad = null;
    }
  }

  public showPassword(): void {
    this.inputType_1 = this.hide_1 ? 'password' : 'text';
    this.hide_1 = !this.hide_1;
  }

  public showPwdConfirmar(): void {
    this.inputType_2 = this.hide_2 ? 'password' : 'text';
    this.hide_2 = !this.hide_2;
  }

  public registrar(): void {
    this.errors = this.alumnosService.validarAlumno(this.alumno, false);
    if (Object.keys(this.errors).length > 0) {
      return;
    }

    const payload: DatosAlumno = {
      ...this.alumno,
      matricula: String(this.alumno.matricula).trim(),
      first_name: String(this.alumno.first_name).trim(),
      last_name: String(this.alumno.last_name).trim(),
      email: String(this.alumno.email).trim(),
      curp: String(this.alumno.curp).trim().toUpperCase(),
      rfc: String(this.alumno.rfc ?? '').trim().toUpperCase(),
      edad: Number(this.alumno.edad),
      ocupacion: String(this.alumno.ocupacion ?? '').trim(),
      carrera: String(this.alumno.carrera ?? '').trim(),
      rol: this.rol || 'alumno',
    };

    this.enviando = true;
    this.alumnosService.registrarAlumno(payload).subscribe({
      next: () => {
        this.enviando = false;
        this.notificationService.success('Alumno registrado correctamente');
        this.regresar();
      },
      error: (error) => {
        this.enviando = false;
        this.notificationService.error(mensajeError(error, 'Error al registrar el alumno'));
      }
    });
  }

  public actualizar(): void {
    this.errors = this.alumnosService.validarAlumno(this.alumno, true);
    if (Object.keys(this.errors).length > 0) {
      return;
    }

    const payload: DatosAlumno = {
      ...this.alumno,
      id: this.alumno.id ?? this.idUser,
      matricula: String(this.alumno.matricula).trim(),
      first_name: String(this.alumno.first_name).trim(),
      last_name: String(this.alumno.last_name).trim(),
      email: String(this.alumno.email).trim(),
      curp: String(this.alumno.curp).trim().toUpperCase(),
      rfc: String(this.alumno.rfc ?? '').trim().toUpperCase(),
      edad: Number(this.alumno.edad),
      ocupacion: String(this.alumno.ocupacion ?? '').trim(),
      carrera: String(this.alumno.carrera ?? '').trim(),
    };

    this.enviando = true;
    this.alumnosService.actualizarAlumno(payload).subscribe({
      next: () => {
        this.enviando = false;
        if (this.alumno.email === this.authService.getUserEmail()) {
          this.authService.actualizarNombreSesion(this.alumno.first_name, this.alumno.last_name);
        }
        this.notificationService.success('Alumno actualizado correctamente');
        this.regresar();
      },
      error: (error) => {
        this.enviando = false;
        this.notificationService.error(mensajeError(error, 'Error al actualizar el alumno'));
      }
    });
  }

  public soloNumeros(event: KeyboardEvent): void {
    permitirSoloNumeros(event);
  }

  private cargarAlumno(): void {
    this.cargando = true;
    this.alumnosService.obtenerAlumnoPorID(this.idUser).subscribe({
      next: (response) => {
        this.cargando = false;
        if (this.authService.isStudent() && response.user.id !== Number(this.authService.getUserId())) {
          this.notificationService.error('No tienes permisos para editar este alumno');
          this.regresar();
          return;
        }
        this.alumno = this.alumnosService.alumnoAFormulario(response);
        this.fechaNacimientoDate = parsearFecha(this.alumno.fecha_nacimiento);
      },
      error: (error) => {
        this.cargando = false;
        this.notificationService.error(mensajeError(error, 'No se pudieron obtener los datos del alumno'));
        this.regresar();
      }
    });
  }
}
