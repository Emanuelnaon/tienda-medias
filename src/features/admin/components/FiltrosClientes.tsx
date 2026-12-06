'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { FiltrosClientes } from '@/src/features/admin/utils/filtrosClientes';

interface FiltrosClientesProps {
    readonly filtros: FiltrosClientes;
    readonly totalResultados: number;
}

const OPCIONES_BLOQUEO = [
    ['todos', 'Todos'],
    ['activos', 'Activos'],
    ['bloqueados', 'Bloqueados'],
] as const;

const OPCIONES_SEGMENTO = [
    ['todos', 'Todos los segmentos'],
    ['sin_pedidos', 'Sin pedidos'],
    ['nuevo', 'Nuevo (1 pedido)'],
    ['regular', 'Regular (2 pedidos)'],
    ['frecuente', 'Frecuente (3+ pedidos)'],
] as const;

const OPCIONES_ORDEN = [
    ['gasto_desc', 'Gasto: mayor a menor'],
    ['gasto_asc', 'Gasto: menor a mayor'],
    ['pedidos_desc', 'Pedidos: mayor a menor'],
    ['pedidos_asc', 'Pedidos: menor a mayor'],
    ['recientes', 'Más recientes'],
    ['antiguos', 'Más antiguos'],
] as const;

export function FiltrosClientes({ filtros, totalResultados }: FiltrosClientesProps) {
    const [isMobileOpen, setIsMobileOpen] = useState(false);
    const filtrosActivos = [
        Boolean(filtros.q),
        filtros.bloqueado !== 'todos',
        filtros.segmento !== 'todos',
        filtros.orden !== 'gasto_desc',
    ].filter(Boolean).length;

    const crearHrefSinFiltro = (clave: keyof FiltrosClientes) => {
        const params = new URLSearchParams();
        if (clave !== 'q' && filtros.q) params.set('q', filtros.q);
        if (clave !== 'bloqueado' && filtros.bloqueado !== 'todos') params.set('bloqueado', filtros.bloqueado);
        if (clave !== 'segmento' && filtros.segmento !== 'todos') params.set('segmento', filtros.segmento);
        if (clave !== 'orden' && filtros.orden !== 'gasto_desc') params.set('orden', filtros.orden);
        const query = params.toString();
        return query ? `/admin/clientes?${query}` : '/admin/clientes';
    };

    const chips = [
        ...(filtros.q ? [{ clave: 'q' as const, etiqueta: `Búsqueda: ${filtros.q}` }] : []),
        ...(filtros.bloqueado !== 'todos' ? [{
            clave: 'bloqueado' as const,
            etiqueta: OPCIONES_BLOQUEO.find(([valor]) => valor === filtros.bloqueado)?.[1] ?? 'Estado',
        }] : []),
        ...(filtros.segmento !== 'todos' ? [{
            clave: 'segmento' as const,
            etiqueta: OPCIONES_SEGMENTO.find(([valor]) => valor === filtros.segmento)?.[1] ?? 'Segmento',
        }] : []),
        ...(filtros.orden !== 'gasto_desc' ? [{
            clave: 'orden' as const,
            etiqueta: OPCIONES_ORDEN.find(([valor]) => valor === filtros.orden)?.[1] ?? 'Orden',
        }] : []),
    ];

    const renderCampos = (sufijo: string) => (
        <>
            <div className="flex flex-col gap-1.5 md:col-span-2">
                <label htmlFor={`clientes-q-${sufijo}`} className="text-xs font-bold text-muted-foreground">Nombre, teléfono o email</label>
                <input
                    id={`clientes-q-${sufijo}`}
                    name="q"
                    type="search"
                    defaultValue={filtros.q}
                    maxLength={80}
                    placeholder="Buscar clientes..."
                    className="min-h-11 rounded-xl border border-border bg-surface px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
                />
            </div>
            <div className="flex flex-col gap-1.5">
                <label htmlFor={`clientes-bloqueado-${sufijo}`} className="text-xs font-bold text-muted-foreground">Estado</label>
                <select id={`clientes-bloqueado-${sufijo}`} name="bloqueado" defaultValue={filtros.bloqueado} className="min-h-11 rounded-xl border border-border bg-surface px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet">
                    {OPCIONES_BLOQUEO.map(([valor, etiqueta]) => <option key={valor} value={valor}>{etiqueta}</option>)}
                </select>
            </div>
            <div className="flex flex-col gap-1.5">
                <label htmlFor={`clientes-segmento-${sufijo}`} className="text-xs font-bold text-muted-foreground">Segmento</label>
                <select id={`clientes-segmento-${sufijo}`} name="segmento" defaultValue={filtros.segmento} className="min-h-11 rounded-xl border border-border bg-surface px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet">
                    {OPCIONES_SEGMENTO.map(([valor, etiqueta]) => <option key={valor} value={valor}>{etiqueta}</option>)}
                </select>
            </div>
            <div className="flex flex-col gap-1.5">
                <label htmlFor={`clientes-orden-${sufijo}`} className="text-xs font-bold text-muted-foreground">Ordenar</label>
                <select id={`clientes-orden-${sufijo}`} name="orden" defaultValue={filtros.orden} className="min-h-11 rounded-xl border border-border bg-surface px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet">
                    {OPCIONES_ORDEN.map(([valor, etiqueta]) => <option key={valor} value={valor}>{etiqueta}</option>)}
                </select>
            </div>
            <div className="flex items-end gap-2 md:col-span-2">
                <button type="submit" className="min-h-11 rounded-xl bg-violet px-5 py-2 text-sm font-bold text-violet-foreground transition-colors hover:bg-violet-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet motion-reduce:transition-none">Aplicar filtros</button>
                <Link href="/admin/clientes" className="inline-flex min-h-11 items-center rounded-xl border border-border bg-surface px-4 py-2 text-sm font-bold text-foreground transition-colors hover:border-violet hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet motion-reduce:transition-none">Limpiar</Link>
            </div>
        </>
    );

    return (
        <section aria-labelledby="titulo-filtros-clientes" className="rounded-2xl border border-border bg-surface p-4 shadow-xs">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <h2 id="titulo-filtros-clientes" className="text-lg font-bold text-foreground">Filtros de clientes</h2>
                    <p className="mt-1 text-xs text-muted-foreground" aria-live="polite">{totalResultados} resultado(s)</p>
                </div>
                <button type="button" onClick={() => setIsMobileOpen((actual) => !actual)} aria-expanded={isMobileOpen} aria-controls="filtros-clientes-mobile" className="min-h-11 rounded-xl border border-border bg-surface px-4 text-sm font-bold text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet md:hidden">
                    Filtros{filtrosActivos > 0 ? ` (${filtrosActivos})` : ''}
                </button>
            </div>

            <form action="/admin/clientes" method="get" className="mt-4 hidden grid-cols-1 gap-4 md:grid md:grid-cols-4">
                {renderCampos('desktop')}
            </form>

            {isMobileOpen && (
                <form id="filtros-clientes-mobile" action="/admin/clientes" method="get" className="mt-4 grid grid-cols-1 gap-4 md:hidden">
                    {renderCampos('mobile')}
                </form>
            )}

            {chips.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2" aria-label="Filtros activos">
                    {chips.map((chip) => (
                        <Link key={chip.clave} href={crearHrefSinFiltro(chip.clave)} className="inline-flex min-h-9 items-center rounded-full border border-violet bg-violet-soft px-3 py-1 text-xs font-bold text-violet-soft-foreground transition-colors hover:bg-violet hover:text-violet-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet motion-reduce:transition-none" aria-label={`Quitar filtro ${chip.etiqueta}`}>
                            {chip.etiqueta} ×
                        </Link>
                    ))}
                    <Link href="/admin/clientes" className="inline-flex min-h-9 items-center rounded-full border border-border px-3 py-1 text-xs font-bold text-muted-foreground hover:text-foreground">Limpiar todos</Link>
                </div>
            )}
        </section>
    );
}
