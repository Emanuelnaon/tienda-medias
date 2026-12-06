import Link from 'next/link';
import { redirect } from 'next/navigation';
import { TarjetaProducto } from '@/src/features/catalogo/components/TarjetaProducto';
import { buscarProductos } from '@/src/features/productos/api/buscarProductos';

interface BuscarPageProps {
    readonly searchParams: Promise<{
        codigo?: string | string[];
        q?: string | string[];
    }>;
}

function obtenerParametro(valor: string | string[] | undefined): string {
    return Array.isArray(valor) ? valor[0] ?? '' : valor ?? '';
}

export default async function BuscarPage({ searchParams }: BuscarPageProps) {
    const parametros = await searchParams;
    const consultaLegacy = obtenerParametro(parametros.codigo);
    const consulta = obtenerParametro(parametros.q);

    if (!consulta && consultaLegacy) {
        redirect(`/buscar?q=${encodeURIComponent(consultaLegacy)}`);
    }

    if (!consulta.trim()) {
        return (
            <section className="mx-auto flex min-h-96 max-w-2xl flex-col items-center justify-center px-4 text-center">
                <span aria-hidden="true" className="mb-5 text-5xl">🔎</span>
                <h1 className="text-3xl font-bold text-foreground">Buscar productos</h1>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    Escribí un código, nombre o descripción en el buscador.
                </p>
                <p className="mt-2 text-xs text-muted-foreground">Ej.: MA-247, 1001 o taza Dragon Ball</p>
            </section>
        );
    }

    let resultado;
    try {
        resultado = await buscarProductos(consulta);
    } catch {
        return (
            <section className="mx-auto flex min-h-96 max-w-2xl flex-col items-center justify-center px-4 text-center">
                <h1 className="text-3xl font-bold text-foreground">No pudimos realizar la búsqueda</h1>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    Ocurrió un problema temporal. Volvé a intentarlo en unos momentos.
                </p>
                <Link
                    href={`/buscar?q=${encodeURIComponent(consulta)}`}
                    className="mt-6 inline-flex min-h-11 items-center rounded-lg border border-border bg-surface px-5 py-3 text-sm font-bold text-foreground transition-colors hover:border-violet hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet motion-reduce:transition-none">
                    Reintentar
                </Link>
            </section>
        );
    }

    if (resultado.coincidenciaCodigo) {
        redirect(`/producto/${resultado.coincidenciaCodigo.id}`);
    }

    if (resultado.resultados.length === 0) {
        return (
            <section className="mx-auto flex min-h-96 max-w-2xl flex-col items-center justify-center px-4 text-center">
                <span aria-hidden="true" className="mb-5 text-5xl">🔍</span>
                <h1 className="text-3xl font-bold text-foreground">Sin resultados</h1>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
                    No encontramos productos para &ldquo;{resultado.termino}&rdquo;. Probá con otro nombre o código.
                </p>
                <Link
                    href="/"
                    className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-primary px-5 py-3 text-sm font-bold text-primary-foreground transition-colors hover:bg-violet hover:text-violet-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet motion-reduce:transition-none">
                    Volver a la tienda
                </Link>
            </section>
        );
    }

    return (
        <section className="mx-auto w-full max-w-6xl px-4 py-8 md:px-8">
            <header className="mb-6">
                <h1 className="text-3xl font-bold text-foreground">Resultados de búsqueda</h1>
                <p className="mt-2 text-sm text-muted-foreground" aria-live="polite">
                    {resultado.resultados.length} resultado(s) para &ldquo;{resultado.termino}&rdquo;
                </p>
            </header>

            <h2 className="sr-only">Productos encontrados</h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {resultado.resultados.map((producto) => (
                    <article key={producto.id} className="min-w-0">
                        <TarjetaProducto producto={producto} />
                        {producto.codigo_corto && (
                            <p className="mt-2 px-1 font-sans text-xs font-bold tracking-wide text-muted-foreground">
                                Código: <span className="text-foreground">{producto.codigo_corto}</span>
                            </p>
                        )}
                    </article>
                ))}
            </div>
        </section>
    );
}
