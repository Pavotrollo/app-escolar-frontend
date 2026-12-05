import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AdminScreen } from './admin-screen';
import { AdministradoresService } from '../../services/administradores-service';
import { AuthService } from '../../services/auth-service';
import { NotificationService } from '../../services/tools/notification-service';

describe('AdminScreen', () => {
  let fixture: ComponentFixture<AdminScreen>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminScreen],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            getUserCompleteName: () => 'Admin Demo',
            getUserRole: () => 'administrador',
          },
        },
        {
          provide: AdministradoresService,
          useValue: {
            obtenerListaAdmins: () =>
              of([
                {
                  id: 1,
                  clave_admin: 'ADM-01',
                  telefono: '2221112233',
                  rfc: 'ABCD000101XYZ',
                  edad: 30,
                  ocupacion: 'Coordinador',
                  user: { id: 10, first_name: 'Laura', last_name: 'Gómez', email: 'laura@test.com' },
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

    fixture = TestBed.createComponent(AdminScreen);
    fixture.detectChanges();
  });

  it('renders administrators in a Bootstrap 5 table', () => {
    const el = fixture.nativeElement as HTMLElement;
    const table = el.querySelector('table.table');
    expect(table).toBeTruthy();
    expect(el.querySelector('mat-paginator')).toBeNull();
    expect(el.textContent).toContain('ADM-01');
    expect(el.textContent).toContain('Laura Gómez');
  });
});
