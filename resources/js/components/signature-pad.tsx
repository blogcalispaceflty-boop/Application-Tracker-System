import { Eraser, PenLine } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';

interface SignaturePadProps {
    /** Called with a PNG data URL after each stroke, or `null` when cleared. */
    onChange: (dataUrl: string | null) => void;
    id?: string;
    label?: string;
    /** Name shown under the signature line (e.g. the typed legal name). */
    signerName?: string;
    error?: string;
    disabled?: boolean;
    height?: number;
    className?: string;
}

/**
 * Hand-drawn canvas e-signature pad. Works with mouse, pen and touch, renders
 * crisply on high-DPI screens and exports a transparent PNG data URL.
 */
export function SignaturePad({
    onChange,
    id,
    label = 'Draw your signature',
    signerName,
    error,
    disabled = false,
    height = 160,
    className = '',
}: SignaturePadProps) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const isDrawingRef = useRef(false);
    const lastPointRef = useRef<{ x: number; y: number } | null>(null);
    const [hasInk, setHasInk] = useState(false);

    const setupCanvas = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) {
            return;
        }
        const ratio = Math.max(window.devicePixelRatio || 1, 1);
        const rect = canvas.getBoundingClientRect();
        canvas.width = Math.round(rect.width * ratio);
        canvas.height = Math.round(rect.height * ratio);
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 2.4;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
        }
    }, []);

    useEffect(() => {
        setupCanvas();
        const canvas = canvasRef.current;
        if (!canvas || typeof ResizeObserver === 'undefined') {
            return;
        }
        let lastWidth = canvas.getBoundingClientRect().width;
        const observer = new ResizeObserver(() => {
            const width = canvas.getBoundingClientRect().width;
            if (Math.abs(width - lastWidth) < 1) {
                return;
            }
            lastWidth = width;
            // Resizing wipes the bitmap, so reset the signature to stay consistent.
            setupCanvas();
            setHasInk(false);
            onChange(null);
        });
        observer.observe(canvas);

        return () => observer.disconnect();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [setupCanvas]);

    const pointFromEvent = (e: ReactPointerEvent<HTMLCanvasElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();

        return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
        if (disabled) {
            return;
        }
        const ctx = e.currentTarget.getContext('2d');
        if (!ctx) {
            return;
        }
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        isDrawingRef.current = true;
        const point = pointFromEvent(e);
        lastPointRef.current = point;
        ctx.beginPath();
        ctx.arc(point.x, point.y, 1.1, 0, Math.PI * 2);
        ctx.fillStyle = '#0f172a';
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(point.x, point.y);
    };

    const handlePointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
        if (!isDrawingRef.current) {
            return;
        }
        const ctx = e.currentTarget.getContext('2d');
        const last = lastPointRef.current;
        if (!ctx || !last) {
            return;
        }
        const point = pointFromEvent(e);
        const midX = (last.x + point.x) / 2;
        const midY = (last.y + point.y) / 2;
        ctx.quadraticCurveTo(last.x, last.y, midX, midY);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(midX, midY);
        lastPointRef.current = point;
    };

    const finishStroke = () => {
        if (!isDrawingRef.current) {
            return;
        }
        isDrawingRef.current = false;
        lastPointRef.current = null;
        const canvas = canvasRef.current;
        if (canvas) {
            setHasInk(true);
            onChange(canvas.toDataURL('image/png'));
        }
    };

    const clear = () => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (canvas && ctx) {
            ctx.save();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.restore();
        }
        setHasInk(false);
        onChange(null);
    };

    return (
        <div className={`space-y-2 ${className}`}>
            <div className="flex items-center justify-between gap-2">
                <label
                    htmlFor={id}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                    <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
                    {label}
                </label>
                <button
                    type="button"
                    onClick={clear}
                    disabled={disabled || !hasInk}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
                >
                    <Eraser className="h-3 w-3" aria-hidden="true" />
                    Clear
                </button>
            </div>

            <div
                data-signature-surface=""
                className={`relative overflow-hidden rounded-xl border-2 border-dashed bg-white ${
                    error
                        ? 'border-rose-400'
                        : hasInk
                          ? 'border-emerald-400'
                          : 'border-slate-300 dark:border-slate-500'
                } ${disabled ? 'opacity-60' : ''}`}
            >
                <canvas
                    id={id}
                    ref={canvasRef}
                    role="img"
                    aria-label={label}
                    style={{ height, touchAction: 'none' }}
                    className={`block w-full ${disabled ? 'cursor-not-allowed' : 'cursor-crosshair'}`}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={finishStroke}
                    onPointerLeave={finishStroke}
                    onPointerCancel={finishStroke}
                />
                {!hasInk && (
                    <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-slate-400 italic">
                        Sign here with your mouse, finger or stylus
                    </span>
                )}
                <div className="pointer-events-none absolute inset-x-6 bottom-8 border-b border-slate-300" />
                <span className="pointer-events-none absolute bottom-2 left-6 text-[10px] font-medium text-slate-400">
                    ✕ {signerName?.trim() ? signerName : 'Signature'}
                </span>
            </div>

            {error && (
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                    {error}
                </p>
            )}
        </div>
    );
}
