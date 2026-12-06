export const PREFIJOS_CODIGO_PRODUCTO = [
    'CA', 'CE', 'CU', 'DA', 'DE', 'DU', 'FA', 'FE', 'FU',
    'GA', 'GE', 'GU', 'JA', 'JE', 'JU', 'KA', 'KE', 'KU',
    'MA', 'ME', 'MU', 'NA', 'NE', 'NU', 'PA', 'PE', 'PU',
    'RA', 'RE', 'RU', 'TA', 'TE', 'TU', 'VA', 'VE', 'VU',
] as const;

const DIGITOS_SEGUROS = '234679';
const FORMATO_CODIGO_GENERADO = /^([A-Z]{2})-[234679]{3}$/;
const FORMATO_COMPACTO_GENERADO = /^([A-Z]{2})([234679]{3})$/;

export type GeneradorEntero = (maximoExclusivo: number) => number;

function seleccionarIndice(generarEntero: GeneradorEntero, maximoExclusivo: number): number {
    const indice = generarEntero(maximoExclusivo);
    if (!Number.isInteger(indice) || indice < 0 || indice >= maximoExclusivo) {
        throw new Error('El generador devolvió un índice fuera de rango.');
    }
    return indice;
}

export function crearCandidatoCodigoProducto(generarEntero: GeneradorEntero): string {
    const prefijo = PREFIJOS_CODIGO_PRODUCTO[
        seleccionarIndice(generarEntero, PREFIJOS_CODIGO_PRODUCTO.length)
    ];
    const sufijo = Array.from({ length: 3 }, () =>
        DIGITOS_SEGUROS[seleccionarIndice(generarEntero, DIGITOS_SEGUROS.length)],
    ).join('');

    return `${prefijo}-${sufijo}`;
}

export function normalizarEntradaCodigo(valor: string): string {
    return valor
        .normalize('NFKC')
        .trim()
        .replace(/^#+/, '')
        .toUpperCase()
        .replace(/[\s-]+/g, '');
}

export function formatearCodigoBuscable(valor: string): string {
    const normalizado = normalizarEntradaCodigo(valor);
    const coincidencia = FORMATO_COMPACTO_GENERADO.exec(normalizado);
    return coincidencia ? `${coincidencia[1]}-${coincidencia[2]}` : normalizado;
}

export function esCodigoGeneradoValido(valor: string): boolean {
    const coincidencia = FORMATO_CODIGO_GENERADO.exec(valor);
    return Boolean(
        coincidencia
        && PREFIJOS_CODIGO_PRODUCTO.includes(
            coincidencia[1] as (typeof PREFIJOS_CODIGO_PRODUCTO)[number],
        ),
    );
}
