import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection
} from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { MatPaginatorIntl } from '@angular/material/paginator';
import { provideNgxMask } from 'ngx-mask';
import { provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { routes } from './app.routes';
import { authInterceptor } from './interceptors/auth.interceptor';
import { AuthService } from './services/auth-service';
import { getSpanishPaginatorIntl } from './shared/spanish-paginator-intl';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    // El interceptor agrega el token de sesión a cada petición
    provideHttpClient(withFetch(), withInterceptors([authInterceptor])),
    // Se valida el token antes de la primera navegación para que una cookie vieja no abra el home
    provideAppInitializer(() => firstValueFrom(inject(AuthService).verificarSesionInicial())),
    provideRouter(routes),
    // Configuración global de ngx-mask para los formularios
    provideNgxMask(),
    // Registramos globalmente los charts para las gráficas
    provideCharts(withDefaultRegisterables()),
    // Configuración para el paginador en idioma español
    { provide: MatPaginatorIntl, useValue: getSpanishPaginatorIntl() },
  ]
};
