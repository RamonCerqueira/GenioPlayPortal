'use client';

import { useEffect, useRef, useState } from 'react';
import type { ProductCategory, PublicProjectDto } from '@genioplay/shared-types';
import type { PortalTheme } from './ThemeToggle';

const CATEGORY_COLORS: Record<ProductCategory, string> = {
  SAAS_APPS: '#10b981', // Emerald Green
  GASTRONOMIA_SOCIAL: '#f97316', // Orange
  EDUCACAO_GOV: '#8b5cf6', // Violet/Purple
  INFRA_AUTOMACAO: '#0ea5e9'
};

interface OrbitNode {
  project: PublicProjectDto;
  ringIndex: number;
  baseAngle: number;
  speed: number;
  tiltX: number;
  tiltZ: number;
  radius: number;
  color: string;
}

interface ProjectedPoint {
  node: OrbitNode;
  sx: number;
  sy: number;
  sz: number;
  scale: number;
}

export function EcosystemOrbit3D({
  projects,
  theme,
  onSelectProject
}: {
  projects: PublicProjectDto[];
  theme: PortalTheme;
  onSelectProject: (p: PublicProjectDto) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0, mx: -999, my: -999, dragging: false, lastX: 0, lastY: 0 });
  const rotRef = useRef({ x: 0.25, y: 0 });
  const hoveredRef = useRef<OrbitNode | null>(null);
  const [hoveredName, setHoveredName] = useState<{ name: string; color: string; x: number; y: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const categories: ProductCategory[] = ['SAAS_APPS', 'GASTRONOMIA_SOCIAL', 'EDUCACAO_GOV'];
    const ringTilts = [
      { tiltX: 0.35, tiltZ: 0.12, radius: 138, speed: 0.0042 },
      { tiltX: -0.45, tiltZ: -0.28, radius: 162, speed: -0.0033 },
      { tiltX: 0.72, tiltZ: -0.18, radius: 118, speed: 0.0052 }
    ];

    const nodes: OrbitNode[] = [];
    categories.forEach((cat, rIdx) => {
      const group = projects.filter((p) => p.category === cat);
      const ring = ringTilts[rIdx]!;
      group.forEach((project, idx) => {
        nodes.push({
          project,
          ringIndex: rIdx,
          baseAngle: (idx / Math.max(group.length, 1)) * Math.PI * 2,
          speed: ring.speed,
          tiltX: ring.tiltX,
          tiltZ: ring.tiltZ,
          radius: ring.radius,
          color: CATEGORY_COLORS[cat]
        });
      });
    });

    const project3D = (x: number, y: number, z: number, cx: number, cy: number, fov: number) => {
      // Global user/parallax rotation
      const rx = rotRef.current.x;
      const ry = rotRef.current.y;
      const cosY = Math.cos(ry);
      const sinY = Math.sin(ry);
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;

      const cosX = Math.cos(rx);
      const sinX = Math.sin(rx);
      const y2 = y * cosX - z1 * sinX;
      const z2 = y * sinX + z1 * cosX;

      const scale = fov / (fov + z2 + 240);
      return { sx: cx + x1 * scale, sy: cy + y2 * scale, sz: z2, scale };
    };

    const ringPoint = (angle: number, r: number, tiltX: number, tiltZ: number) => {
      const x0 = Math.cos(angle) * r;
      const z0 = Math.sin(angle) * r;
      const y0 = 0;

      const cosX = Math.cos(tiltX);
      const sinX = Math.sin(tiltX);
      const y1 = y0 * cosX - z0 * sinX;
      const z1 = y0 * sinX + z0 * cosX;

      const cosZ = Math.cos(tiltZ);
      const sinZ = Math.sin(tiltZ);
      const x2 = x0 * cosZ - y1 * sinZ;
      const y2 = x0 * sinZ + y1 * cosZ;
      return { x: x2, y: y2, z: z1 };
    };

    let rafId = 0;
    let tick = 0;
    let lastProjected: ProjectedPoint[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      const cx = w / 2;
      const cy = h / 2;
      const scaleFactor = Math.min(w, h) / 380;
      const fov = 420 * scaleFactor;
      const isDark = theme === 'dark';

      ctx.clearRect(0, 0, w, h);

      if (!prefersReduced) {
        tick += 1;
        if (!pointerRef.current.dragging) {
          rotRef.current.y += 0.0022;
          rotRef.current.x += (0.22 + pointerRef.current.y * 0.28 - rotRef.current.x) * 0.04;
        }
      }

      // Draw orbital rings
      ringTilts.forEach((ring, rIdx) => {
        const cat = categories[rIdx]!;
        const color = CATEGORY_COLORS[cat];
        ctx.beginPath();
        const steps = 72;
        for (let i = 0; i <= steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const p3 = ringPoint(a, ring.radius * scaleFactor, ring.tiltX, ring.tiltZ);
          const p2 = project3D(p3.x, p3.y, p3.z, cx, cy, fov);
          if (i === 0) ctx.moveTo(p2.sx, p2.sy);
          else ctx.lineTo(p2.sx, p2.sy);
        }
        ctx.strokeStyle = isDark ? `${color}38` : `${color}45`;
        ctx.lineWidth = 1.1;
        ctx.stroke();
      });

      // Project nodes
      const projected: ProjectedPoint[] = nodes.map((node) => {
        const a = node.baseAngle + tick * node.speed;
        const p3 = ringPoint(a, node.radius * scaleFactor, node.tiltX, node.tiltZ);
        const p2 = project3D(p3.x, p3.y, p3.z, cx, cy, fov);
        return { node, ...p2 };
      });
      projected.sort((a, b) => b.sz - a.sz);
      lastProjected = projected;

      // Hit test hover
      let hit: OrbitNode | null = null;
      let hitPt: ProjectedPoint | null = null;
      for (let i = projected.length - 1; i >= 0; i--) {
        const pt = projected[i]!;
        const dx = pointerRef.current.mx - pt.sx;
        const dy = pointerRef.current.my - pt.sy;
        if (Math.hypot(dx, dy) < 16) {
          hit = pt.node;
          hitPt = pt;
          break;
        }
      }
      hoveredRef.current = hit;
      if (hit && hitPt) {
        canvas.style.cursor = 'pointer';
        setHoveredName({ name: hit.project.name, color: hit.color, x: hitPt.sx, y: hitPt.sy });
      } else {
        canvas.style.cursor = pointerRef.current.dragging ? 'grabbing' : 'grab';
        setHoveredName(null);
      }

      // Draw back nodes
      const drawNode = (pt: ProjectedPoint) => {
        const isHovered = hoveredRef.current?.project.slug === pt.node.project.slug;
        // Connection line to core
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(pt.sx, pt.sy);
        ctx.strokeStyle = isHovered
          ? pt.node.color
          : isDark
            ? 'rgba(255,255,255,0.08)'
            : 'rgba(18,18,17,0.09)';
        ctx.lineWidth = isHovered ? 1.5 : 0.7;
        ctx.stroke();

        // Halo
        const r = (pt.node.project.isFeatured ? 6.5 : 4.5) * pt.scale * (isHovered ? 1.55 : 1);
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, r * 2.1, 0, Math.PI * 2);
        ctx.fillStyle = `${pt.node.color}${isHovered ? '35' : '18'}`;
        ctx.fill();

        // Node sphere
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, r, 0, Math.PI * 2);
        ctx.fillStyle = pt.node.color;
        ctx.fill();

        if (pt.node.project.isFeatured || isHovered) {
          ctx.beginPath();
          ctx.arc(pt.sx, pt.sy, r, 0, Math.PI * 2);
          ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.65)' : 'rgba(255,255,255,0.9)';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      };

      projected.filter((p) => p.sz >= 0).forEach(drawNode);

      // Central GenioPlay Core
      const coreR = 26 * scaleFactor;
      const coreGrad = ctx.createRadialGradient(
        cx - coreR * 0.3,
        cy - coreR * 0.3,
        2,
        cx,
        cy,
        coreR
      );
      if (isDark) {
        coreGrad.addColorStop(0, '#f4f4f5');
        coreGrad.addColorStop(0.55, '#52525b');
        coreGrad.addColorStop(1, '#18181b');
      } else {
        coreGrad.addColorStop(0, '#52525b');
        coreGrad.addColorStop(0.55, '#18181b');
        coreGrad.addColorStop(1, '#09090b');
      }

      // Soft outer aura
      ctx.beginPath();
      ctx.arc(cx, cy, coreR * 1.65, 0, Math.PI * 2);
      ctx.fillStyle = isDark ? 'rgba(139,92,246,0.12)' : 'rgba(16,185,129,0.10)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
      ctx.fillStyle = coreGrad;
      ctx.fill();

      ctx.font = `600 ${Math.max(9, Math.round(10 * scaleFactor))}px var(--font-mono), monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isDark ? '#09090b' : '#fafaf9';
      ctx.fillText('GP', cx, cy);

      // Front nodes
      projected.filter((p) => p.sz < 0).forEach(drawNode);

      rafId = requestAnimationFrame(draw);
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      pointerRef.current.mx = x;
      pointerRef.current.my = y;
      pointerRef.current.x = (x / rect.width - 0.5) * 2;
      pointerRef.current.y = (y / rect.height - 0.5) * 2;

      if (pointerRef.current.dragging) {
        rotRef.current.y += (x - pointerRef.current.lastX) * 0.008;
        rotRef.current.x = Math.max(
          -1.1,
          Math.min(1.1, rotRef.current.x + (y - pointerRef.current.lastY) * 0.006)
        );
        pointerRef.current.lastX = x;
        pointerRef.current.lastY = y;
      }
    };

    const onDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerRef.current.dragging = true;
      pointerRef.current.lastX = e.clientX - rect.left;
      pointerRef.current.lastY = e.clientY - rect.top;
    };

    const onUp = (e: PointerEvent) => {
      const wasDragging = pointerRef.current.dragging;
      pointerRef.current.dragging = false;
      if (wasDragging && hoveredRef.current) {
        onSelectProject(hoveredRef.current.project);
      } else {
        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;
        for (let i = lastProjected.length - 1; i >= 0; i--) {
          const pt = lastProjected[i]!;
          if (Math.hypot(mx - pt.sx, my - pt.sy) < 16) {
            onSelectProject(pt.node.project);
            break;
          }
        }
      }
    };

    const onLeave = () => {
      pointerRef.current.dragging = false;
      pointerRef.current.mx = -999;
      pointerRef.current.my = -999;
      setHoveredName(null);
    };

    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointerleave', onLeave);

    draw();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointerleave', onLeave);
    };
  }, [projects, theme, onSelectProject]);

  return (
    <div className="relative flex h-[320px] w-full items-center justify-center sm:h-[380px]">
      <canvas ref={canvasRef} className="h-full w-full touch-none" />
      {hoveredName && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-lg border border-line bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink shadow-lg"
          style={{ left: hoveredName.x, top: hoveredName.y - 12 }}
        >
          <span
            className="mr-1.5 inline-block h-2 w-2 rounded-full"
            style={{ backgroundColor: hoveredName.color }}
          />
          {hoveredName.name}
        </div>
      )}
      <div className="pointer-events-none absolute bottom-1 flex flex-wrap items-center justify-center gap-3 font-mono text-[10px] text-subtle">
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-emerald-500" /> SaaS & Apps
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-orange-500" /> Gastronomia
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-violet-500" /> Educação
        </span>
      </div>
    </div>
  );
}
