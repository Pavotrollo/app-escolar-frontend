import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AlumnosScreen } from './alumnos-screen';
import { AlumnosService } from '../../services/alumnos-service';
import { AuthService } from '../../services/auth-service';
import { NotificationService } from '../../services/tools/notification-service';

describe('AlumnosScreen', () => {
  let component: AlumnosScreen;
  let fixture: ComponentFixture<AlumnosScreen>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AlumnosScreen],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            getUserCompleteName: () => 'Admin Demo',
            getUserRole: () => 'administrador',
            getUserId: () => '1',
          },
        },
        {
          provide: AlumnosService,
          useValue: {
            obtenerListaAlumnos: () =>
              of([
                {
                  id: 1,
                  matricula: '202200010',
                  curp: 'CURP12345678901234',
                  rfc: 'ABCD020101XYZ',
                  fecha_nacimiento: '2002-01-01T00:00:00Z',
                  edad: 24,
                  telefono: '2221112233',
                  ocupacion: 'Estudiante',
                  user: { id: 30, first_name: 'Luis', last_name: 'Torres', email: 'luis@test.com' },
                },
                {
                  id: 2,
                  matricula: '202200002',
                  curp: 'CURP98765432109876',
                  rfc: 'EFGH030202XYZ',
                  fecha_nacimiento: '2003-02-02T00:00:00Z',
                  edad: 23,
                  telefono: '2224445566',
                  ocupacion: 'Estudiante',
                  user: { id: 31, first_name: 'Sofía', last_name: 'Castro', email: 'sofia@test.com' },
                },
              ]),
          },
        },
        {
          provide: NotificationService,
          useValue: { error: jasmine.createSpy('error') },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AlumnosScreen);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders Material table with paginator, sort headers, and name filter', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('table[mat-table]')).toBeTruthy();
    expect(el.querySelector('mat-paginator')).toBeTruthy();
    expect(el.querySelectorAll('[mat-sort-header]').length).toBe(3);

    const input = el.querySelector('input[matInput]') as HTMLInputElement;
    input.value = 'sofia';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(component.dataSource.filteredData.length).toBe(1);
    expect(component.dataSource.filteredData[0].matricula).toBe('202200002');
  });
});
