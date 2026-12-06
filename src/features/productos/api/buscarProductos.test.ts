import { describe, expect, it } from 'vitest';
import {
    escaparPatronIlike,
    normalizarTerminoBusqueda,
    ordenarResultadosPorRelevancia,
    type ProductoResultadoBusqueda,
} from './buscarProductos';

function crearProducto(
    id: string,
    nombre: string,
    descripcion: string | null,
    createdAt: string,
): ProductoResultadoBusqueda {
    return {
        id,
        nombre,
        descripcion,
        created_at: createdAt,
        categoria_id: null,
        categorias: null,
        codigo_corto: null,
        galeria_imagenes: null,
        imagen_url: null,
        precio: 100,
        stock: 1,
        talles_disponibles: ['Único'],
        tenant_id: '00000000-0000-0000-0000-000000000000',
        user_id: null,
    };
}

describe('buscarProductos', () => {
    it('normaliza espacios y limita la longitud del termino', () => {
        expect(normalizarTerminoBusqueda('  taza Dragon Ball  ')).toBe('taza Dragon Ball');
        expect(normalizarTerminoBusqueda('a'.repeat(100))).toHaveLength(80);
    });

    it('escapa comodines de ilike sin construir una expresion or', () => {
        expect(escaparPatronIlike('50%_\\')).toBe('50\\%\\_\\\\');
    });

    it('ordena nombre exacto, prefijo, contenido y descripcion', () => {
        const resultados = ordenarResultadosPorRelevancia([
            crearProducto('4', 'Accesorio', 'Incluye una taza especial', '2026-01-04'),
            crearProducto('3', 'Gran taza térmica', null, '2026-01-03'),
            crearProducto('2', 'Taza Dragon Ball', null, '2026-01-02'),
            crearProducto('1', 'Taza', null, '2026-01-01'),
        ], 'taza');

        expect(resultados.map((producto) => producto.id)).toEqual(['1', '2', '3', '4']);
    });

    it('usa la fecha mas reciente como desempate', () => {
        const resultados = ordenarResultadosPorRelevancia([
            crearProducto('viejo', 'Taza roja', null, '2026-01-01'),
            crearProducto('nuevo', 'Taza azul', null, '2026-01-02'),
        ], 'taza');

        expect(resultados.map((producto) => producto.id)).toEqual(['nuevo', 'viejo']);
    });
});
