import { describe, expect, it } from 'vitest';
import {
    normalizarFiltrosProductosAdmin,
    sanitizarBusquedaProductosAdmin,
} from './productosQueries';

describe('productosQueries', () => {
    it('aplica valores predeterminados a parametros ausentes o invalidos', () => {
        expect(normalizarFiltrosProductosAdmin({
            categoria: 'no-es-uuid',
            codigo: 'cualquiera',
            disponibilidad: 'negativo',
            orden: 'aleatorio',
        })).toEqual({
            q: '',
            categoria: '',
            codigo: 'todos',
            disponibilidad: 'todos',
            orden: 'recientes',
        });
    });

    it('conserva solamente filtros permitidos', () => {
        expect(normalizarFiltrosProductosAdmin({
            q: '  ja-332  ',
            categoria: 'b5afa9d1-45f0-44ee-b6c4-18b615cd6762',
            codigo: 'con_codigo',
            disponibilidad: 'bajo',
            orden: 'stock_asc',
        })).toEqual({
            q: 'ja-332',
            categoria: 'b5afa9d1-45f0-44ee-b6c4-18b615cd6762',
            codigo: 'con_codigo',
            disponibilidad: 'bajo',
            orden: 'stock_asc',
        });
    });

    it('usa el primer valor cuando un parametro esta repetido', () => {
        expect(normalizarFiltrosProductosAdmin({ orden: ['precio_desc', 'stock_asc'] }).orden)
            .toBe('precio_desc');
    });

    it('retira metacaracteres de PostgREST manteniendo texto legible', () => {
        expect(sanitizarBusquedaProductosAdmin('  taza,(50%)_azul\\  ')).toBe('taza 50 azul');
    });

    it('limita la busqueda a ochenta caracteres', () => {
        expect(sanitizarBusquedaProductosAdmin('a'.repeat(100))).toHaveLength(80);
    });
});
