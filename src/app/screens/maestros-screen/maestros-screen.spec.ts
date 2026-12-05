import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { MaestrosScreen } from './maestros-screen';
import { MaestrosService } from '../../services/maestros-service';
import { AuthService } from '../../services/auth-service';
import { NotificationService } from '../../services/tools/notification-service';

describe('MaestrosScreen', () => {
  let component: MaestrosScreen;
  let fixture: ComponentFixture<MaestrosScreen>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MaestrosScreen],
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
          provide: MaestrosService,
          useValue: {
            obtenerListaMaestros: () =>
              of([
                {
                  id: 1,
                  id_trabajador: '200',
                  fecha_nacimiento: '1985-05-10T00:00:00Z',
                  telefono: '2221112233',
                  rfc: 'ABCD850510XYZ',
                  cubiculo: 'B-101',
                  area_investigacion: 'Bases de Datos',
                  materias_array: ['BD'],
                  user: { id: 20, first_name: 'Pedro', last_name: 'Sánchez', email: 'pedro@test.com' },
                },
                {
                  id: 2,
                  id_trabajador: '30',
                  fecha_nacimiento: '1990-01-15T00:00:00Z',
                  telefono: '2224445566',
                  rfc: 'EFGH900115XYZ',
                  cubiculo: 'B-102',
                  area_investigacion: 'IA',
                  materias_array: ['IA'],
                  user: { id: 21, first_name: 'Ana', last_name: 'Álvarez', email: 'ana@test.com' },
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

    fixture = TestBed.createComponent(MaestrosScreen);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders Material table with paginator, sort headers, and name filter', () => {
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('table[mat-table]')).toBeTruthy();
    expect(el.querySelector('mat-paginator')).toBeTruthy();
    expect(el.querySelectorAll('[mat-sort-header]').length).toBe(3);

    const input = el.querySelector('input[matInput]') as HTMLInputElement;
    input.value = 'ana';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(component.dataSource.filteredData.length).toBe(1);
    expect(component.dataSource.filteredData[0].id_trabajador).toBe('30');
  });
});
