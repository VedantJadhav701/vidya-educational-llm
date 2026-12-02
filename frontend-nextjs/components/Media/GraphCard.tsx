'use client';

import { useEffect, useRef, useState, MouseEvent } from 'react';
import { Download, Grid3x3, Minus, Plus } from 'lucide-react';
import { generateGraphData } from '@/lib/graph';
import { useTheme } from '@/lib/theme';

interface GraphCardProps {
  expr: string;
  title?: string;
}

export default function GraphCard({ expr, title }: GraphCardProps) {
  const theme = useTheme();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [range, setRange] = useState(10);
  const [showGrid, setShowGrid] = useState(true);
  const [hoverPos, setHoverPos] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    const isDark = theme === 'dark';

    // Theme-Responsive Background
    ctx.fillStyle = isDark ? '#15162a' : '#ffffff';
    ctx.fillRect(0, 0, width, height);

    const seriesList = generateGraphData(expr);
    const colors = isDark 
      ? ['#ff8a3d', '#a5a6ff', '#4fd1c0', '#f472b6', '#facc15']
      : ['#ee6a1f', '#3536a8', '#0b7f74', '#be185d', '#a16207'];

    const margin = 40;
    const plotWidth = width - 2 * margin;
    const plotHeight = height - 2 * margin;

    const xMin = -range;
    const xMax = range;
    const yMin = -range;
    const yMax = range;

    const toCanvasX = (x: number) => margin + ((x - xMin) / (xMax - xMin)) * plotWidth;
    const toCanvasY = (y: number) => height - margin - ((y - yMin) / (yMax - yMin)) * plotHeight;

    // Grid lines
    if (showGrid) {
      ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.05)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);

      const gridStep = range > 10 ? 5 : 2;

      for (let x = -range; x <= range; x += gridStep) {
        const cx = toCanvasX(x);
        ctx.beginPath();
        ctx.moveTo(cx, margin);
        ctx.lineTo(cx, height - margin);
        ctx.stroke();
      }

      for (let y = -range; y <= range; y += gridStep) {
        const cy = toCanvasY(y);
        ctx.beginPath();
        ctx.moveTo(margin, cy);
        ctx.lineTo(width - margin, cy);
        ctx.stroke();
      }
    }

    // Main Axes
    ctx.setLineDash([]);
    ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.35)';
    ctx.lineWidth = 1.5;

    // X Axis
    const cy0 = toCanvasY(0);
    ctx.beginPath();
    ctx.moveTo(margin, cy0);
    ctx.lineTo(width - margin, cy0);
    ctx.stroke();

    // Y Axis
    const cx0 = toCanvasX(0);
    ctx.beginPath();
    ctx.moveTo(cx0, margin);
    ctx.lineTo(cx0, height - margin);
    ctx.stroke();

    // Axis Ticks & Labels
    ctx.fillStyle = isDark ? '#9a9cb0' : '#64667c';
    ctx.font = '10px Inter, sans-serif';
    ctx.textAlign = 'center';

    const tickStep = range > 10 ? 5 : 2;
    for (let x = -range; x <= range; x += tickStep) {
      if (x !== 0) {
        ctx.fillText(String(x), toCanvasX(x), Math.min(Math.max(cy0 + 14, margin + 12), height - margin - 4));
      }
    }

    ctx.textAlign = 'right';
    for (let y = -range; y <= range; y += tickStep) {
      if (y !== 0) {
        ctx.fillText(String(y), Math.min(Math.max(cx0 - 6, margin + 18), width - margin - 4), toCanvasY(y) + 4);
      }
    }

    // Plot Curves
    seriesList.forEach((series, idx) => {
      const color = colors[idx % colors.length];
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;

      if (series.isVertical && series.vVal !== undefined) {
        const vx = toCanvasX(series.vVal);
        ctx.beginPath();
        ctx.moveTo(vx, margin);
        ctx.lineTo(vx, height - margin);
        ctx.stroke();
      } else if (series.points.length > 0) {
        ctx.beginPath();
        let started = false;
        series.points.forEach((pt) => {
          const cx = toCanvasX(pt.x);
          const cy = toCanvasY(pt.y);
          if (!started) {
            ctx.moveTo(cx, cy);
            started = true;
          } else {
            ctx.lineTo(cx, cy);
          }
        });
        ctx.stroke();
      }
    });

    // Hover Coordinate Indicator
    if (hoverPos) {
      const hcx = toCanvasX(hoverPos.x);
      const hcy = toCanvasY(hoverPos.y);

      if (hcx >= margin && hcx <= width - margin && hcy >= margin && hcy <= height - margin) {
        ctx.strokeStyle = isDark ? '#a5a6ff' : '#3536a8';
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 2]);

        ctx.beginPath();
        ctx.moveTo(hcx, margin);
        ctx.lineTo(hcx, height - margin);
        ctx.moveTo(margin, hcy);
        ctx.lineTo(width - margin, hcy);
        ctx.stroke();

        ctx.fillStyle = isDark ? '#a5a6ff' : '#3536a8';
        ctx.beginPath();
        ctx.arc(hcx, hcy, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Border
    ctx.setLineDash([]);
    ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.1)';
    ctx.lineWidth = 1;
    ctx.strokeRect(margin, margin, plotWidth, plotHeight);

  }, [expr, range, showGrid, hoverPos, theme]);

  const handleMouseMove = (e: MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    // Convert CSS pixels to canvas pixels; the canvas is scaled to fit its card.
    const px = ((e.clientX - rect.left) * canvas.width) / rect.width;
    const py = ((e.clientY - rect.top) * canvas.height) / rect.height;

    const margin = 40;
    const plotWidth = canvas.width - 2 * margin;
    const plotHeight = canvas.height - 2 * margin;

    const x = -range + ((px - margin) / plotWidth) * (2 * range);
    const y = range - ((py - margin) / plotHeight) * (2 * range);

    setHoverPos({ x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) });
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `${title || 'graph'}.png`;
    link.href = dataUrl;
    link.click();
  };

  const btn = 'inline-flex items-center justify-center w-8 h-8 rounded-full border border-line text-ink-2 hover:text-ink hover:border-line-strong transition-colors';

  return (
    <figure className="w-full max-w-[440px] rounded-2xl border border-line bg-surface overflow-hidden shadow-card">
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-line">
        <figcaption className="font-mono text-[13px] text-ink truncate">{title || expr}</figcaption>
        <div className="flex items-center gap-1.5 shrink-0">
          <button type="button" onClick={() => setShowGrid((v) => !v)} aria-pressed={showGrid} aria-label="Toggle grid" className={`${btn} ${showGrid ? 'bg-bg-subtle text-ink' : ''}`}>
            <Grid3x3 className="w-3.5 h-3.5" />
          </button>
          <button type="button" onClick={() => setRange((r) => Math.max(5, r - 5))} aria-label="Zoom in" className={btn}>
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button type="button" onClick={() => setRange((r) => Math.min(25, r + 5))} aria-label="Zoom out" className={btn}>
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button type="button" onClick={handleDownload} aria-label="Download graph as PNG" className={btn}>
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={440}
          height={280}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoverPos(null)}
          role="img"
          aria-label={`Graph of ${expr} from -${range} to ${range}`}
          className="block w-full h-auto cursor-crosshair"
        />
        {hoverPos && (
          <div className="absolute top-2 right-2 rounded-lg border border-line bg-surface/95 px-2 py-1 font-mono text-[11px] text-ink-2 shadow-card">
            x {hoverPos.x}, y {hoverPos.y}
          </div>
        )}
      </div>
      <p className="px-4 py-2 border-t border-line text-[12px] text-muted">Range ±{range} · hover to trace</p>
    </figure>
  );
}
