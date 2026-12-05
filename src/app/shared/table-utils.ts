import { MatTableDataSource } from '@angular/material/table';
import { UsuarioApi } from '../interfaces/usuarios.interfaces';

export interface UsuarioConPerfil {
  user: UsuarioApi;
}

/** Normaliza texto para comparaciones sin distinción de mayúsculas ni acentos. */
export function normalizeText(value: string | null | undefined): string {
  return (value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

/**
 * Configura sortingDataAccessor y filterPredicate en un MatTableDataSource
 * para ordenar por ID, nombre y apellidos, y filtrar por nombre completo.
 */
export function configureUserTableDataSource<T extends UsuarioConPerfil>(
  dataSource: MatTableDataSource<T>,
  idColumn: keyof T & string
): void {
  dataSource.sortingDataAccessor = (item: T, property: string): string | number => {
    if (property === idColumn) {
      const rawId = String(item[idColumn] ?? '').trim();
      return /^\d+$/.test(rawId) ? Number(rawId) : rawId.toLowerCase();
    }
    if (property === 'first_name') {
      return normalizeText(item.user?.first_name);
    }
    if (property === 'last_name') {
      return normalizeText(item.user?.last_name);
    }
    const value = (item as unknown as Record<string, string | number | undefined>)[property];
    return typeof value === 'string' ? normalizeText(value) : (value ?? '');
  };

  dataSource.filterPredicate = (item: T, filter: string): boolean => {
    const query = normalizeText(filter);
    if (!query) {
      return true;
    }
    const fullName = normalizeText(`${item.user?.first_name ?? ''} ${item.user?.last_name ?? ''}`);
    return fullName.includes(query);
  };
}
