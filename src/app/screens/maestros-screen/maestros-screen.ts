import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { PageHeader } from '../../partials/page-header/page-header';
import { AuthService } from '../../services/auth-service';
import { MaestrosService } from '../../services/maestros-service';
import { NotificationService } from '../../services/tools/notification-service';
import { MaestroApi } from '../../interfaces/usuarios.interfaces';
import { configureUserTableDataSource } from '../../shared/table-utils';
import { DatosModalEliminar, EliminarUsuarioModal } from '../../modals/eliminar-user-modal/eliminar-user-modal';

@Component({
  selector: 'app-maestros-screen',
  imports: [...SHARED_IMPORTS, PageHeader, MatTableModule, MatPaginatorModule, MatSortModule],
  templateUrl: './maestros-screen.html',
  styleUrl: './maestros-screen.scss',
})
export class MaestrosScreen implements OnInit {
  private authService = inject(AuthService);
  private maestrosService = inject(MaestrosService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);
  private dialog = inject(MatDialog);

  public name_user: string = '';
  public rol: string = '';
  public cargando: boolean = false;
  public filterValue: string = '';

  public displayedColumns: string[] = [
    'id_trabajador',
    'first_name',
    'last_name',
    'email',
    'fecha_nacimiento',
    'telefono',
    'rfc',
    'cubiculo',
    'area_investigacion',
    'editar',
    'eliminar'
  ];

  public dataSource = new MatTableDataSource<MaestroApi>([]);

  // La tabla está dentro de un @if, por eso paginador y ordenamiento se asignan cuando aparecen en la vista
  @ViewChild(MatPaginator) set paginator(paginator: MatPaginator | undefined) {
    if (paginator) {
      this.dataSource.paginator = paginator;
    }
  }

  @ViewChild(MatSort) set sort(sort: MatSort | undefined) {
    if (sort) {
      this.dataSource.sort = sort;
    }
  }

  ngOnInit(): void {
    configureUserTableDataSource(this.dataSource, 'id_trabajador');
    this.name_user = this.authService.getUserCompleteName();
    this.rol = this.authService.getUserRole();
    this.obtenerMaestros();
  }

  public obtenerMaestros(): void {
    this.cargando = true;
    this.maestrosService.obtenerListaMaestros().pipe(
      finalize(() => this.cargando = false)
    ).subscribe({
      next: (response) => {
        this.dataSource.data = response;
      },
      error: () => {
        this.notificationService.error('No se pudo obtener la lista de maestros');
      }
    });
  }

  public applyFilter(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.filterValue = value;
    this.dataSource.filter = value.trim().toLowerCase();
    this.dataSource.paginator?.firstPage();
  }

  public clearFilter(): void {
    this.filterValue = '';
    this.dataSource.filter = '';
    this.dataSource.paginator?.firstPage();
  }

  public onSortChange(): void {
    this.dataSource.paginator?.firstPage();
  }

  // idMaestro identifica el registro; idUsuario es la cuenta asociada, que es la que se guarda en la sesión
  public goEditar(idMaestro: number, idUsuario: number): void {
    const userId = Number(this.authService.getUserId());

    if (this.rol === 'administrador' || (this.rol === 'maestro' && userId === idUsuario)) {
      this.router.navigate(['registro-usuarios', 'maestro', idMaestro]);
    } else {
      this.notificationService.error('No tienes permisos para editar este maestro');
    }
  }

  // Abre el modal de confirmación; el modal es quien borra al maestro (DELETE)
  public delete(idMaestro: number, idUsuario: number, nombre: string = ''): void {
    const esPropioRegistro = idUsuario === Number(this.authService.getUserId());
    // El administrador puede eliminar a cualquier maestro; un maestro solo su propio registro
    if (this.rol !== 'administrador' && !(this.rol === 'maestro' && esPropioRegistro)) {
      this.notificationService.error('No tienes permisos para eliminar este maestro');
      return;
    }

    this.dialog.open<EliminarUsuarioModal, DatosModalEliminar, boolean>(EliminarUsuarioModal, {
      data: { id: idMaestro, rol: 'maestro', nombre: nombre.trim() },
      panelClass: 'modal-eliminar',
      width: '420px',
      maxWidth: '92vw',
      autoFocus: 'dialog',
    }).afterClosed().subscribe((eliminado) => {
      if (!eliminado) {
        return;
      }
      // Si el maestro eliminó su propia cuenta, su sesión ya no es válida
      if (esPropioRegistro) {
        this.authService.destroyUser();
        this.notificationService.success('Tu cuenta fue eliminada correctamente');
        this.router.navigate(['/login']);
        return;
      }
      this.notificationService.success('Maestro eliminado correctamente');
      this.obtenerMaestros();
    });
  }
}
