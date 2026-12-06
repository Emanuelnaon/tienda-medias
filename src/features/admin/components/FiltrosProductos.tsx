'use client';

import { useState } from 'react';
import Link from 'next/link';
import type {
    FiltrosProductosAdmin,
    ProductoAdmin,
} from '@/src/features/admin/api/productosQueries';

type CategoriaFiltro = NonNullable<ProductoAdmin['categorias']>;

interface FiltrosProductosProps {
    readonly categorias: ReadonlyArray<CategoriaFiltro>;
    readonly filtros: FiltrosProductosAdmin;
    readonly totalResultados: number;
}

const OPCIONES_DISPONIBILIDAD = [
    ['todos', 'Todo el stock'],
    ['disponible', 'Con stock'],
    ['bajo', 'Stock bajo (1-5)'],
    ['agotado', 'Agotados'],
] as const;

const OPCIONES_CODIGO = [
    ['todos', 'Todos los códigos'],
    ['con_codigo', 'Con código'],
    ['sin_codigo', 'Sin código'],
] as const;

const OPCIONES_ORDEN = [
    ['recientes', 'Más recientes'],
    ['antiguos', 'Más antiguos'],
    ['precio_asc', 'Precio: menor a mayor'],
    ['precio_desc', 'Precio: mayor a menor'],
    ['stock_asc', 'Stock: menor a mayor'],
    ['stock_desc', 'Stock: mayor a menor'],
] as const;

export function FiltrosProductos({ categorias, filtros, totalResultados }: FiltrosProductosProps) {
    const [isMobileOpen, setIsMobileOpen] = useState(false);
    const filtrosActivos = [
        Boolean(filtros.q),
        Boolean(filtros.categoria),
        filtros.disponibilidad !== 'todos',
        filtros.codigo !== 'todos',
        filtros.orden !== 'recientes',
    ].filter(Boolean).length;

    const crearHrefSinFiltro = (clave: keyof FiltrosProductosAdmin) => {
        const params = new URLSearchParams();
        if (clave !== 'q' && filtros.q) params.set('q', filtros.q);
        if (clave !== 'categoria' && filtros.categoria) params.set('categoria', filtros.categoria);
        if (clave !== 'disponibilidad' && filtros.disponibilidad !== 'todos') params.set('disponibilidad', filtros.disponibilidad);
        if (clave !== 'codigo' && filtros.codigo !== 'todos') params.set('codigo', filtros.codigo);
        if (clave !== 'orden' && filtros.orden !== 'recientes') params.set('orden', filtros.orden);
        const query = params.toString();
        return query ? `/admin?${query}` : '/admin';
    };

    const chips = [
        ...(filtros.q ? [{ clave: 'q' as const, etiqueta: `Búsqueda: ${filtros.q}` }] : []),
        ...(filtros.categoria ? [{
            clave: 'categoria' as const,
            etiqueta: `Categoría: ${categorias.find((categoria) => categoria.id === filtros.categoria)?.nombre ?? 'Seleccionada'}`,
        }] : []),
        ...(filtros.disponibilidad !== 'todos' ? [{
            clave: 'disponibilidad' as const,
            etiqueta: OPCIONES_DISPONIBILIDAD.find(([valor]) => valor === filtros.disponibilidad)?.[1] ?? 'Disponibilidad',
        }] : []),
        ...(filtros.codigo !== 'todos' ? [{
            clave: 'codigo' as const,
            etiqueta: OPCIONES_CODIGO.find(([valor]) => valor === filtros.codigo)?.[1] ?? 'Código',
        }] : []),
        ...(filtros.orden !== 'recientes' ? [{
            clave: 'orden' as const,
            etiqueta: OPCIONES_ORDEN.find(([valor]) => valor === filtros.orden)?.[1] ?? 'Orden',
        }] : []),
    ];

    const renderCampos = (sufijo: string) => (
        <>
            <div className="flex flex-col gap-1.5 md:col-span-2">
                <label htmlFor={`productos-q-${sufijo}`} className="text-xs font-bold text-muted-foreground">Código o nombre</label>
                <input
                    id={`productos-q-${sufijo}`}
                    name="q"
                    type="search"
                    defaultValue={filtros.q}
                    maxLength={80}
                    placeholder="Ej. JA-332 o taza"
                    className="min-h-11 rounded-xl border border-border bg-surface px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet"
                />
            </div>
            <div className="flex flex-col gap-1.5">
                <label htmlFor={`productos-categoria-${sufijo}`} className="text-xs font-bold text-muted-foreground">Categoría</label>
                <select id={`productos-categoria-${sufijo}`} name="categoria" defaultValue={filtros.categoria} className="min-h-11 rounded-xl border border-border bg-surface px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet">
                    <option value="">Todas</option>
                    {categorias.map((categoria) => <option key={categoria.id} value={categoria.id}>{categoria.nombre}</option>)}
                </select>
            </div>
            <div className="flex flex-col gap-1.5">
                <label htmlFor={`productos-stock-${sufijo}`} className="text-xs font-bold text-muted-foreground">Disponibilidad</label>
                <select id={`productos-stock-${sufijo}`} name="disponibilidad" defaultValue={filtros.disponibilidad} className="min-h-11 rounded-xl border border-border bg-surface px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet">
                    {OPCIONES_DISPONIBILIDAD.map(([valor, etiqueta]) => <option key={valor} value={valor}>{etiqueta}</option>)}
                </select>
            </div>
            <div className="flex flex-col gap-1.5">
                <label htmlFor={`productos-codigo-${sufijo}`} className="text-xs font-bold text-muted-foreground">Código público</label>
                <select id={`productos-codigo-${sufijo}`} name="codigo" defaultValue={filtros.codigo} className="min-h-11 rounded-xl border border-border bg-surface px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet">
                    {OPCIONES_CODIGO.map(([valor, etiqueta]) => <option key={valor} value={valor}>{etiqueta}</option>)}
                </select>
            </div>
            <div className="flex flex-col gap-1.5">
                <label htmlFor={`productos-orden-${sufijo}`} className="text-xs font-bold text-muted-foreground">Ordenar</label>
                <select id={`productos-orden-${sufijo}`} name="orden" defaultValue={filtros.orden} className="min-h-11 rounded-xl border border-border bg-surface px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet">
                    {OPCIONES_ORDEN.map(([valor, etiqueta]) => <option key={valor} value={valor}>{etiqueta}</option>)}
                </select>
            </div>
            <div className="flex items-end gap-2 md:col-span-2">
                <button type="submit" className="min-h-11 rounded-xl bg-violet px-5 py-2 text-sm font-bold text-violet-foreground transition-colors hover:bg-violet-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet motion-reduce:transition-none">Aplicar filtros</button>
                <Link href="/admin" className="inline-flex min-h-11 items-center rounded-xl border border-border bg-surface px-4 py-2 text-sm font-bold text-foreground transition-colors hover:border-violet hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet motion-reduce:transition-none">Limpiar</Link>
            </div>
        </>
    );

    return (
        <section aria-labelledby="titulo-filtros-productos" className="rounded-2xl border border-border bg-surface p-4 shadow-xs">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <h2 id="titulo-filtros-productos" className="text-lg font-bold text-foreground">Filtros del inventario</h2>
                    <p className="mt-1 text-xs text-muted-foreground" aria-live="polite">{totalResultados} resultado(s)</p>
                </div>
                <button type="button" onClick={() => setIsMobileOpen((actual) => !actual)} aria-expanded={isMobileOpen} aria-controls="filtros-productos-mobile" className="min-h-11 rounded-xl border border-border bg-surface px-4 text-sm font-bold text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet md:hidden">
                    Filtros{filtrosActivos > 0 ? ` (${filtrosActivos})` : ''}
                </button>
            </div>

            <form action="/admin" method="get" className="mt-4 hidden grid-cols-1 gap-4 md:grid md:grid-cols-4">
                {renderCampos('desktop')}
            </form>

            {isMobileOpen && (
                <form id="filtros-productos-mobile" action="/admin" method="get" className="mt-4 grid grid-cols-1 gap-4 md:hidden">
                    {renderCampos('mobile')}
                </form>
            )}

            {chips.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2" aria-label="Filtros activos">
                    {chips.map((chip) => (
                        <Link
                            key={chip.clave}
                            href={crearHrefSinFiltro(chip.clave)}
                            className="inline-flex min-h-9 items-center rounded-full border border-violet bg-violet-soft px-3 py-1 text-xs font-bold text-violet-soft-foreground transition-colors hover:bg-violet hover:text-violet-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet motion-reduce:transition-none"
                            aria-label={`Quitar filtro ${chip.etiqueta}`}>
                            {chip.etiqueta} ×
                        </Link>
                    ))}
                </div>
            )}
        </section>
    );
}
