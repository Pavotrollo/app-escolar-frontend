import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { configureUserTableDataSource, normalizeText } from './table-utils';

interface MockUserRow {
  id: number;
  codigo: string;
  user: {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
  };
}

describe('table-utils', () => {
  it('normalizes text by stripping accents, trimming, and lowercasing', () => {
    expect(normalizeText('  José Ángel  ')).toBe('jose angel');
    expect(normalizeText(null)).toBe('');
  });

  it('sorts numerically by id column and alphabetically by first_name and last_name', () => {
    const dataSource = new MatTableDataSource<MockUserRow>([]);
    configureUserTableDataSource(dataSource, 'codigo');

    const rows: MockUserRow[] = [
      { id: 1, codigo: '100', user: { id: 10, first_name: 'Carlos', last_name: 'Zapata', email: 'c@test.com' } },
      { id: 2, codigo: '20', user: { id: 11, first_name: 'ana', last_name: 'Álvarez', email: 'a@test.com' } },
      { id: 3, codigo: '3', user: { id: 12, first_name: 'Beatriz', last_name: 'Méndez', email: 'b@test.com' } },
    ];

    const byId = dataSource.sortData([...rows], { active: 'codigo', direction: 'asc' } as MatSort);
    expect(byId.map((r) => r.codigo)).toEqual(['3', '20', '100']);

    const byFirstName = dataSource.sortData([...rows], { active: 'first_name', direction: 'asc' } as MatSort);
    expect(byFirstName.map((r) => r.user.first_name)).toEqual(['ana', 'Beatriz', 'Carlos']);

    const byLastName = dataSource.sortData([...rows], { active: 'last_name', direction: 'desc' } as MatSort);
    expect(byLastName.map((r) => r.user.last_name)).toEqual(['Zapata', 'Méndez', 'Álvarez']);
  });

  it('filters rows by user first_name and last_name regardless of accents or casing', () => {
    const dataSource = new MatTableDataSource<MockUserRow>([
      { id: 1, codigo: '100', user: { id: 10, first_name: 'José', last_name: 'Pérez', email: 'correo@buap.mx' } },
      { id: 2, codigo: '101', user: { id: 11, first_name: 'María', last_name: 'López', email: 'maria@test.com' } },
    ]);
    configureUserTableDataSource(dataSource, 'codigo');

    dataSource.filter = 'jose perez';
    expect(dataSource.filteredData.length).toBe(1);
    expect(dataSource.filteredData[0].codigo).toBe('100');

    // Should not match email domain when filtering by user name
    dataSource.filter = 'buap';
    expect(dataSource.filteredData.length).toBe(0);
  });
});
