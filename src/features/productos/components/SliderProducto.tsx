'use client';

import Image from 'next/image';
import { ArrowLeft, ArrowRight, Copy } from 'lucide-react';
import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import type { Database } from '@/src/types/supabase';
import { BotonesCompartir } from './BotonesCompartir';

type Producto = Database['public']['Tables']['productos']['Row'];

interface SliderProductoProps {
    producto: Producto;
}

export function SliderProducto({ producto }: SliderProductoProps) {
    const imagenes = useMemo(() => {
        const galeria = Array.isArray(producto.galeria_imagenes)
            ? producto.galeria_imagenes.filter((url): url is string => Boolean(url && url.trim()))
            : [];

        if (galeria.length > 0) {
            return galeria;
        }

        return producto.imagen_url ? [producto.imagen_url] : [];
    }, [producto.galeria_imagenes, producto.imagen_url]);

    const [imagenActiva, setImagenActiva] = useState(0);
    const [touchStartX, setTouchStartX] = useState<number | null>(null);
    const [codigoCopiado, setCodigoCopiado] = useState(false);

    const irAImagen = (indice: number) => {
        if (imagenes.length === 0) return;
        setImagenActiva((indice + imagenes.length) % imagenes.length);
    };

    const manejarTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
        setTouchStartX(event.touches[0]?.clientX ?? null);
    };

    const manejarTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
        if (touchStartX === null) return;

        const diferenciaX = (event.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;

        if (Math.abs(diferenciaX) > 50) {
            if (diferenciaX < 0) {
                irAImagen(imagenActiva + 1);
            } else {
                irAImagen(imagenActiva - 1);
            }
        }

        setTouchStartX(null);
    };

    const handleCopiarCodigo = async () => {
        if (!producto.codigo_corto) return;

        try {
            await navigator.clipboard.writeText(producto.codigo_corto);
            setCodigoCopiado(true);
            toast.success('Código copiado');
        } catch {
            toast.error('No se pudo copiar el código');
        }
    };

    return (
        <div className="w-full md:w-1/2">
            <div
                className={`relative aspect-square w-full overflow-hidden rounded-xl border border-border shadow-sm ${imagenes.length === 0 ? 'bg-muted text-muted-foreground' : 'bg-surface'}`}
                onTouchStart={manejarTouchStart}
                onTouchEnd={manejarTouchEnd}>
                {imagenes.length === 0 ? (
                    <div className="flex h-full items-center justify-center">Sin imagen disponible</div>
                ) : (
                    <>
                        <Image
                            src={imagenes[imagenActiva]}
                            alt={`${producto.nombre} ${imagenActiva + 1}`}
                            fill
                            priority
                            sizes="(max-width: 768px) 100vw, 50vw"
                            className="object-cover transition-transform duration-300 ease-out"
                        />

                        {imagenes.length > 1 && (
                            <>
                                <button
                                    type="button"
                                    aria-label="Imagen anterior"
                                    onClick={() => irAImagen(imagenActiva - 1)}
                                    className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface text-foreground shadow-md transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet">
                                    <ArrowLeft className="h-4 w-4" />
                                </button>
                                <button
                                    type="button"
                                    aria-label="Imagen siguiente"
                                    onClick={() => irAImagen(imagenActiva + 1)}
                                    className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface text-foreground shadow-md transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet">
                                    <ArrowRight className="h-4 w-4" />
                                </button>
                            </>
                        )}
                    </>
                )}

                <BotonesCompartir
                    productoId={producto.id}
                    productoNombre={producto.nombre}
                    productoPrecio={producto.precio}
                />

                {producto.codigo_corto && (
                    <div className="absolute bottom-3 left-3 z-10 flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-foreground shadow-md">
                        <span className="select-text font-sans text-xs font-bold tracking-wide sm:text-sm">
                            Código: {producto.codigo_corto}
                        </span>
                        <button
                            type="button"
                            onClick={handleCopiarCodigo}
                            aria-label={`Copiar código ${producto.codigo_corto}`}
                            title="Copiar código"
                            className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet motion-reduce:transition-none">
                            <Copy aria-hidden="true" className="h-4 w-4" />
                        </button>
                        <span className="sr-only" aria-live="polite">
                            {codigoCopiado ? `Código ${producto.codigo_corto} copiado` : ''}
                        </span>
                    </div>
                )}
            </div>

            {producto.codigo_corto && (
                <p className="mt-2 text-sm text-muted-foreground">
                    Código del producto:{' '}
                    <strong className="select-text font-sans tracking-wide text-foreground">
                        {producto.codigo_corto}
                    </strong>
                </p>
            )}

            {imagenes.length > 1 && (
                <div className="mt-3 grid grid-cols-4 gap-2 md:grid-cols-5">
                    {imagenes.map((url, index) => {
                        const activo = index === imagenActiva;

                        return (
                            <button
                                key={`${url}-${index}`}
                                type="button"
                                aria-label={`Ver imagen ${index + 1}`}
                                onClick={() => setImagenActiva(index)}
                                onMouseEnter={() => setImagenActiva(index)}
                                className={`relative h-16 overflow-hidden rounded-lg border transition-all ${
                                    activo
                                        ? 'border-foreground ring-2 ring-foreground/20'
                                        : 'border-border hover:border-foreground/60'
                                }`}>
                                <Image
                                    src={url}
                                    alt={`Miniatura ${index + 1}`}
                                    fill
                                    sizes="80px"
                                    className="object-cover"
                                />
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
