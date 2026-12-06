import { describe, expect, it } from 'vitest';
import { coincideBusquedaCliente, normalizarFiltrosClientes } from './filtrosClientes';

describe('filtrosClientes', () => {
    it('normaliza parametros ausentes, invalidos, repetidos y busqueda larga', () => {
        expect(normalizarFiltrosClientes({
            q: ['  cliente  ', 'ignorado'],
            bloqueado: 'inesperado',
            segmento: 'desconocido',
            orden: 'aleatorio',
            extra: 'no permitido',
        })).toEqual({ q: 'cliente', bloqueado: 'todos', segmento: 'todos', orden: 'gasto_desc' });
        expect(normalizarFiltrosClientes({ q: 'x'.repeat(100) }).q).toHaveLength(80);
        expect(normalizarFiltrosClientes({ bloqueado: 'bloqueados', segmento: 'frecuente', orden: 'antiguos' }))
            .toEqual({ q: '', bloqueado: 'bloqueados', segmento: 'frecuente', orden: 'antiguos' });
    });

    it('busca nombre y email ignorando mayusculas y equivalencias Unicode NFKC', () => {
        const cliente = { nombre_completo: 'Ａna Pérez', email: 'ANA@example.com', telefono: '+54 (11) 2855-5582' };
        expect(coincideBusquedaCliente(cliente, 'ana pérez')).toBe(true);
        expect(coincideBusquedaCliente(cliente, 'ana perez')).toBe(true);
        expect(coincideBusquedaCliente(cliente, 'example.com')).toBe(true);
    });

    it('compara teléfonos por sus dígitos y rechaza coincidencias vacías', () => {
        const cliente = { nombre_completo: 'Ana', email: null, telefono: '+54 (11) 2855-5582' };
        expect(coincideBusquedaCliente(cliente, '11 2855')).toBe(true);
        expect(coincideBusquedaCliente(cliente, '---')).toBe(false);
        expect(coincideBusquedaCliente(cliente, '   ')).toBe(true);
    });
});
