import { describe, expect, it } from 'vitest';
import { crearQueryPedidos, buscarPedidos, normalizarFechaPedido, normalizarFiltrosPedidos } from './filtrosPedidos';
import type { PedidoPendiente } from '../actions/pedidosActions';

describe('filtros de pedidos', () => {
    it('valida fechas calendario y rechaza formatos inválidos', () => {
        expect(normalizarFechaPedido('2024-02-29')).toBe('2024-02-29');
        expect(normalizarFechaPedido('2023-02-29')).toBe('');
        expect(normalizarFechaPedido('2024-2-09')).toBe('');
    });

    it('normaliza allowlists y limita la búsqueda a 80 caracteres', () => {
        const filters = normalizarFiltrosPedidos({ estado: 'nope', orden: 'x', comprobante: 'x', envio: 'x', q: ' a'.padEnd(90, 'b') });
        expect(filters.estado).toBe('pendiente');
        expect(filters.orden).toBe('recientes');
        expect(filters.comprobante).toBe('todos');
        expect(filters.envio).toBe('todos');
        expect(filters.q).toHaveLength(80);
    });

    it('serializa sólo filtros permitidos y elimina valores por defecto', () => {
        expect(crearQueryPedidos(new URLSearchParams('estado=todos&orden=recientes&q=Ana&evil=https%3A%2F%2Fevil')))
            .toBe('estado=todos&q=Ana');
    });

    it('busca por prefijo de id, nombre y teléfono normalizado', () => {
        const pedido = { id: 'ABC-123', cliente: { nombre_completo: 'Ana Pérez', telefono: '+54 (11) 1234-5678' } } as PedidoPendiente;
        expect(buscarPedidos([pedido], 'abc')).toEqual([pedido]);
        expect(buscarPedidos([pedido], 'PEREZ')).toEqual([pedido]);
        expect(buscarPedidos([pedido], '1112345678')).toEqual([pedido]);
        expect(buscarPedidos([pedido], 'otro')).toEqual([]);
    });
});
