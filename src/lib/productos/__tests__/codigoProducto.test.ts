import { describe, expect, it } from 'vitest';
import {
    crearCandidatoCodigoProducto,
    esCodigoGeneradoValido,
    formatearCodigoBuscable,
    normalizarEntradaCodigo,
    PREFIJOS_CODIGO_PRODUCTO,
} from '../codigoProducto';

describe('codigoProducto', () => {
    it('genera el formato canonico con caracteres permitidos', () => {
        const indices = [18, 0, 1, 5];
        const codigo = crearCandidatoCodigoProducto(() => indices.shift() ?? 0);

        expect(codigo).toBe('MA-239');
        expect(esCodigoGeneradoValido(codigo)).toBe(true);
    });

    it('permite alcanzar el ultimo prefijo y digito sin salir de rango', () => {
        const codigo = crearCandidatoCodigoProducto((maximo) => maximo - 1);

        expect(codigo).toBe(`${PREFIJOS_CODIGO_PRODUCTO.at(-1)}-999`);
        expect(esCodigoGeneradoValido(codigo)).toBe(true);
    });

    it('rechaza indices invalidos del generador', () => {
        expect(() => crearCandidatoCodigoProducto((maximo) => maximo)).toThrow(
            'índice fuera de rango',
        );
    });

    it.each([
        ['#ma 247', 'MA247'],
        ['ma-247', 'MA247'],
        ['  #MA-247  ', 'MA247'],
        ['1001', '1001'],
    ])('normaliza %s como %s', (entrada, esperado) => {
        expect(normalizarEntradaCodigo(entrada)).toBe(esperado);
    });

    it.each([
        ['#ma 247', 'MA-247'],
        ['MA247', 'MA-247'],
        ['1001', '1001'],
    ])('formatea %s para buscar como %s', (entrada, esperado) => {
        expect(formatearCodigoBuscable(entrada)).toBe(esperado);
    });

    it.each(['MA-205', 'OZ-247', 'MA247', 'MA-248'])('rechaza el codigo ambiguo o no canonico %s', (codigo) => {
        expect(esCodigoGeneradoValido(codigo)).toBe(false);
    });
});
