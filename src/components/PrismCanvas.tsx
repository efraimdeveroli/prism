'use client';

import React, { useEffect, useRef } from 'react';
import { Channel, FeedEvent } from '@/lib/types';
import { fmtCompact } from '@/lib/format';
import { useEngine } from '@/lib/engine-context';

interface PrismCanvasProps {
  mode: 'all' | Channel;
  graduationPct?: number;
  height?: number;
}

// Hero (overview) animation speed. 1 = original speed; lower is calmer.
const HERO_SPEED = 0.45;

const CHANNEL_RGB: Record<Channel, [number, number, number]> = {
  flare: [255, 90, 38],
  scatter: [92, 225, 255],
  depth: [59, 107, 255],
};

// Short plain-language caption for a fee event, shown on its beam in the hero.
function captionFor(ev: FeedEvent): string {
  if (ev.channel === 'flare') return `🔥 Burned ${fmtCompact(ev.tokenAmount)} $PRISM`;
  if (ev.channel === 'scatter') return `+${ev.wallets ?? 12} new holders`;
  return `+${ev.solAmount.toFixed(2)} SOL saved for liquidity`;
}

interface Caption {
  ch: Channel;
  text: string;
  born: number;
}

interface Packet {
  t: number;
  speed: number;
  channel: Channel;
  size: number;
}

interface IncomingPulse {
  t: number;
  speed: number;
  triggered: boolean;
}

interface Ember {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
  hot: number;
}

interface BurnShard {
  x: number;
  y: number;
  vy: number;
  rot: number;
  vrot: number;
  size: number;
  heat: number;
}

interface WalletNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  lit: number;
  targetLit: number;
  ring: number;
  r: number;
}

interface ScatterPhoton {
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  cx: number;
  cy: number;
  t: number;
  speed: number;
  targetIdx: number;
}

interface DepthBubble {
  x: number;
  y: number;
  r: number;
  vy: number;
  wobble: number;
  phase: number;
}

interface DepthDrop {
  x: number;
  y: number;
  vy: number;
  splashed: boolean;
}

export function PrismCanvas({ mode, graduationPct = 74.6, height = 380 }: PrismCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { subscribePulse, triggerRefraction } = useEngine();

  const pointerRef = useRef({ x: 0.5, y: 0.5, smoothX: 0.5, smoothY: 0.5, active: false });
  const pulseRef = useRef<{ flare: number; scatter: number; depth: number; shock: number; rippleX: number }>({
    flare: 0,
    scatter: 0,
    depth: 0,
    shock: 0,
    rippleX: 0.5,
  });

  // External event hooks for spawning dramatic effects on click/pulse
  const burstFnRef = useRef<((ch: Channel) => void) | null>(null);
  const captionsRef = useRef<Caption[]>([]);

  useEffect(() => {
    return subscribePulse((channel, ev) => {
      if (ev) {
        const list = captionsRef.current.filter((c) => c.ch !== channel);
        list.push({ ch: channel, text: captionFor(ev), born: performance.now() });
        captionsRef.current = list;
      }
      pulseRef.current[channel] = 1;
      pulseRef.current.shock = 1;
      burstFnRef.current?.(channel);
    });
  }, [subscribePulse]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let width = 800;
    let h = height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Mode-specific simulation state
    const packets: Packet[] = [];
    const incoming: IncomingPulse[] = [];
    const embers: Ember[] = [];
    const shards: BurnShard[] = [];
    const nodes: WalletNode[] = [];
    const photons: ScatterPhoton[] = [];
    const bubbles: DepthBubble[] = [];
    const drops: DepthDrop[] = [];
    let waveEnergy = 0;
    // Frame-rate independent motion for the hero: 1 = one 60fps frame.
    let lastMs = 0;
    let motion = 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(320, rect.width);
      h = rect.height || height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (mode === 'scatter' && nodes.length === 0) {
        for (let i = 0; i < 40; i++) {
          const lit = i < 16 ? 1 : 0;
          nodes.push({
            x: width * (0.06 + Math.random() * 0.88),
            y: h * (0.1 + Math.random() * 0.8),
            vx: (Math.random() - 0.5) * 0.18,
            vy: (Math.random() - 0.5) * 0.18,
            lit,
            targetLit: lit,
            ring: 0,
            r: 2.2 + Math.random() * 2,
          });
        }
      }
      if (mode === 'depth' && bubbles.length === 0) {
        for (let i = 0; i < 42; i++) {
          bubbles.push({
            x: Math.random() * width,
            y: h * 0.3 + Math.random() * h * 0.7,
            r: 1.2 + Math.random() * 3,
            vy: 0.35 + Math.random() * 0.75,
            wobble: 0.4 + Math.random() * 1.1,
            phase: Math.random() * Math.PI * 2,
          });
        }
      }
    };

    resize();
    window.addEventListener('resize', resize);

    const spawnEmberBurst = (cx: number, cy: number, count: number, boost = 1) => {
      for (let i = 0; i < count; i++) {
        const ang = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.5;
        const spd = (1.1 + Math.random() * 3.1) * boost;
        embers.push({
          x: cx + (Math.random() - 0.5) * 32,
          y: cy + (Math.random() - 0.5) * 16,
          vx: Math.cos(ang) * spd * 0.75,
          vy: Math.sin(ang) * spd,
          r: 1.2 + Math.random() * 2.8,
          life: 0,
          maxLife: 45 + Math.random() * 65,
          hot: 0.5 + Math.random() * 0.5,
        });
      }
      if (embers.length > 260) embers.splice(0, embers.length - 260);
    };

    const fireScatterPhotons = (count: number) => {
      if (nodes.length === 0) return;
      const sx = width * 0.5;
      const sy = h * 0.5;
      for (let i = 0; i < count; i++) {
        const idx = Math.floor(Math.random() * nodes.length);
        const target = nodes[idx];
        const midX = (sx + target.x) * 0.5 + (Math.random() - 0.5) * 90;
        const midY = (sy + target.y) * 0.5 + (Math.random() - 0.5) * 90;
        photons.push({
          sx,
          sy,
          tx: target.x,
          ty: target.y,
          cx: midX,
          cy: midY,
          t: 0,
          speed: 0.022 + Math.random() * 0.014,
          targetIdx: idx,
        });
      }
    };

    burstFnRef.current = (ch: Channel) => {
      if (mode === 'all') {
        incoming.push({ t: 0, speed: 0.045, triggered: false });
      } else if (mode === 'flare') {
        spawnEmberBurst(pointerRef.current.smoothX * width, h * 0.72, 42, 1.45);
      } else if (mode === 'scatter') {
        fireScatterPhotons(6);
      } else if (mode === 'depth') {
        drops.push({ x: pointerRef.current.smoothX * width, y: 12, vy: 2.5, splashed: false });
        waveEnergy = Math.min(1.6, waveEnergy + 0.9);
      }
      void ch;
    };

    // Seed initial visuals
    if (mode === 'all') {
      (['flare', 'scatter', 'depth'] as Channel[]).forEach((ch) => {
        packets.push({ t: Math.random(), speed: 0.008 + Math.random() * 0.006, channel: ch, size: 3 });
      });
    } else if (mode === 'flare') {
      for (let i = 0; i < 7; i++) {
        shards.push({
          x: width * (0.12 + Math.random() * 0.76),
          y: Math.random() * h * 0.6,
          vy: 0.45 + Math.random() * 0.55,
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 0.03,
          size: 7 + Math.random() * 6,
          heat: 0,
        });
      }
      spawnEmberBurst(width * 0.5, h * 0.85, 50, 0.9);
    } else if (mode === 'scatter') {
      fireScatterPhotons(4);
    }

    const drawAllMode = (t: number) => {
      const ptr = pointerRef.current;
      const tilt = ptr.active ? (ptr.smoothY - 0.5) * 58 : Math.sin(t * 0.55 * HERO_SPEED) * 11;
      const shiftX = ptr.active ? (ptr.smoothX - 0.5) * 18 : 0;

      const cx = width * (width < 560 ? 0.3 : 0.34) + shiftX;
      const cy = h * 0.52;
      const triSize = Math.min(width * 0.17, h * 0.38, 118);

      const topV = { x: cx, y: cy - triSize * 0.96 };
      const leftV = { x: cx - triSize * 0.94, y: cy + triSize * 0.72 };
      const rightV = { x: cx + triSize * 0.94, y: cy + triSize * 0.72 };

      const strikeX = (topV.x + leftV.x) * 0.52;
      const strikeY = (topV.y + leftV.y) * 0.52;
      const inY = strikeY + tilt * 0.7;

      const rightEdge = (u: number) => ({
        x: topV.x + (rightV.x - topV.x) * u,
        y: topV.y + (rightV.y - topV.y) * u,
      });

      // Subtle optical chamber vignette & ambient depth
      const amb = ctx.createRadialGradient(cx, cy, 10, cx, cy, width * 0.55);
      amb.addColorStop(0, `rgba(92, 225, 255, ${0.06 + pulseRef.current.shock * 0.08})`);
      amb.addColorStop(0.5, 'rgba(18, 28, 48, 0.08)');
      amb.addColorStop(1, 'rgba(6, 8, 13, 0)');
      ctx.fillStyle = amb;
      ctx.fillRect(0, 0, width, h);

      const beamSpecs: {
        ch: Channel;
        u: number;
        du: number;
        exitX: number;
        exitY: number;
        endY: number;
        nm: string;
        label: string;
      }[] = [
        { ch: 'flare', u: 0.44, du: 0.045, ...{ exitX: rightEdge(0.44).x, exitY: rightEdge(0.44).y }, endY: h * 0.2 + tilt * -0.42, nm: 'BUY + BURN', label: 'FLARE · 1/3' },
        { ch: 'scatter', u: 0.55, du: 0.045, ...{ exitX: rightEdge(0.55).x, exitY: rightEdge(0.55).y }, endY: h * 0.5 + tilt * -0.12, nm: 'NEW HOLDERS', label: 'SCATTER · 1/3' },
        { ch: 'depth', u: 0.66, du: 0.045, ...{ exitX: rightEdge(0.66).x, exitY: rightEdge(0.66).y }, endY: h * 0.8 + tilt * 0.34, nm: 'LOCKED LIQUIDITY', label: 'DEPTH · 1/3' },
      ];

      // Right-side chamber atmospheric glows
      beamSpecs.forEach(({ ch, endY }) => {
        const [r, g, b] = CHANNEL_RGB[ch];
        const p = pulseRef.current[ch];
        const cg = ctx.createRadialGradient(width * 0.9, endY, 8, width * 0.84, endY, width * 0.34);
        cg.addColorStop(0, `rgba(${r},${g},${b},${0.13 + p * 0.22})`);
        cg.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = cg;
        ctx.fillRect(0, 0, width, h);
      });

      // Smoked glass prism body with 3D facet shading
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(topV.x, topV.y);
      ctx.lineTo(rightV.x, rightV.y);
      ctx.lineTo(leftV.x, leftV.y);
      ctx.closePath();

      const bodyGrad = ctx.createLinearGradient(leftV.x, topV.y, rightV.x, rightV.y);
      bodyGrad.addColorStop(0, 'rgba(42, 58, 86, 0.58)');
      bodyGrad.addColorStop(0.5, 'rgba(18, 26, 40, 0.44)');
      bodyGrad.addColorStop(1, 'rgba(8, 12, 20, 0.62)');
      ctx.fillStyle = bodyGrad;
      ctx.fill();

      // Clip interior to draw internal facet sheen & seamless dispersion fan
      ctx.clip();

      // Internal glass bevel reflection along left face
      const bevelGrad = ctx.createLinearGradient(leftV.x, leftV.y, cx, cy);
      bevelGrad.addColorStop(0, 'rgba(255,255,255,0.14)');
      bevelGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = bevelGrad;
      ctx.beginPath();
      ctx.moveTo(topV.x, topV.y);
      ctx.lineTo(leftV.x, leftV.y);
      ctx.lineTo(cx, cy + 8);
      ctx.closePath();
      ctx.fill();

      // Internal dispersion fan meeting the exact right-edge exit points
      beamSpecs.forEach(({ ch, u, du, exitX, exitY }) => {
        const [r, g, b] = CHANNEL_RGB[ch];
        const p = pulseRef.current[ch];
        const topE = rightEdge(u - du);
        const botE = rightEdge(u + du);
        const fanGrad = ctx.createLinearGradient(strikeX, strikeY, exitX, exitY);
        fanGrad.addColorStop(0, `rgba(255,255,255,${0.55 + p * 0.3})`);
        fanGrad.addColorStop(0.35, `rgba(${r},${g},${b},${0.45 + p * 0.4})`);
        fanGrad.addColorStop(1, `rgba(${r},${g},${b},${0.8 + p * 0.2})`);

        ctx.beginPath();
        ctx.moveTo(strikeX, strikeY);
        ctx.lineTo(topE.x + 2, topE.y);
        ctx.lineTo(botE.x + 2, botE.y);
        ctx.closePath();
        ctx.fillStyle = fanGrad;
        ctx.fill();
      });
      ctx.restore();

      // Volumetric external refracted beams starting flush on the exact slanted glass edge
      beamSpecs.forEach(({ ch, u, du, exitX, exitY, endY, nm, label }) => {
        const [r, g, b] = CHANNEL_RGB[ch];
        const p = pulseRef.current[ch];
        const spread = 16 + p * 15;
        const topE = rightEdge(u - du);
        const botE = rightEdge(u + du);

        // Soft outer volumetric cone flush with internal fan
        const coneGrad = ctx.createLinearGradient(exitX, exitY, width, endY);
        coneGrad.addColorStop(0, `rgba(${r},${g},${b},${0.76 + p * 0.24})`);
        coneGrad.addColorStop(0.55, `rgba(${r},${g},${b},${0.26 + p * 0.3})`);
        coneGrad.addColorStop(1, `rgba(${r},${g},${b},${0.06 + p * 0.16})`);

        ctx.beginPath();
        ctx.moveTo(topE.x, topE.y);
        ctx.lineTo(width, endY - spread);
        ctx.lineTo(width, endY + spread);
        ctx.lineTo(botE.x, botE.y);
        ctx.closePath();
        ctx.fillStyle = coneGrad;
        ctx.fill();

        // Crisp luminous inner core ray connecting strike -> glass edge -> right edge
        const coreGrad = ctx.createLinearGradient(exitX, exitY, width, endY);
        coreGrad.addColorStop(0, `rgba(${Math.min(255, r + 90)},${Math.min(255, g + 90)},${Math.min(255, b + 90)},${0.92 + p * 0.08})`);
        coreGrad.addColorStop(0.7, `rgba(${r},${g},${b},${0.55 + p * 0.4})`);
        coreGrad.addColorStop(1, `rgba(${r},${g},${b},0.15)`);

        ctx.beginPath();
        ctx.moveTo(exitX, exitY);
        ctx.lineTo(width, endY);
        ctx.strokeStyle = coreGrad;
        ctx.lineWidth = 2 + p * 2.2;
        ctx.stroke();

        // Channel label & what it does, on the right edge (kept clear of the hint line)
        const ly = Math.max(24, Math.min(h - 62, endY - 19));
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'right';
        ctx.fillStyle = `rgba(${r},${g},${b},${0.86 + p * 0.14})`;
        ctx.fillText(label, width - 18, ly);
        ctx.font = '500 9.5px "JetBrains Mono", monospace';
        ctx.fillStyle = 'rgba(190,202,218,0.72)';
        ctx.fillText(nm, width - 18, ly + 13);

        // Caption for the latest event on this beam: fades in, holds, fades out
        const cap = captionsRef.current.find((c) => c.ch === ch);
        if (cap) {
          const age = (performance.now() - cap.born) / 1000;
          const life = 4.2;
          if (age > life) {
            captionsRef.current = captionsRef.current.filter((c) => c !== cap);
          } else {
            const a = Math.min(1, age / 0.35) * Math.min(1, (life - age) / 0.8);
            const rise = (1 - Math.min(1, age / 0.5)) * 6;
            ctx.font = '600 12.5px "Space Grotesk", system-ui, sans-serif';
            const tw = ctx.measureText(cap.text).width;
            const bx = width - 18 - tw - 10;
            const by = ly + 22 + rise;
            ctx.fillStyle = `rgba(6, 8, 13, ${0.72 * a})`;
            ctx.strokeStyle = `rgba(${r},${g},${b},${0.55 * a})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.roundRect(bx, by, tw + 20, 22, 6);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = `rgba(238, 242, 247, ${a})`;
            ctx.fillText(cap.text, width - 18, by + 15);
          }
        }
      });

      // Travelling photon packets starting from exact glass exit point
      if (!reducedMotion && Math.random() < 0.07 * motion) {
        const ch = (['flare', 'scatter', 'depth'] as Channel[])[Math.floor(Math.random() * 3)];
        packets.push({ t: 0, speed: 0.011 + Math.random() * 0.008, channel: ch, size: 2.6 + Math.random() * 1.8 });
      }
      for (let i = packets.length - 1; i >= 0; i--) {
        const pk = packets[i];
        if (!reducedMotion) pk.t += pk.speed * motion;
        const spec = beamSpecs.find((b) => b.ch === pk.channel)!;
        const px = spec.exitX + (width - spec.exitX) * pk.t;
        const py = spec.exitY + (spec.endY - spec.exitY) * pk.t;
        const [r, g, b] = CHANNEL_RGB[pk.channel];
        const glow = ctx.createRadialGradient(px, py, 0.5, px, py, pk.size * 5);
        glow.addColorStop(0, 'rgba(255,255,255,0.95)');
        glow.addColorStop(0.35, `rgba(${r},${g},${b},0.75)`);
        glow.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(px, py, pk.size * 5, 0, Math.PI * 2);
        ctx.fill();
        if (pk.t >= 1) packets.splice(i, 1);
      }

      // Crisp prism glass outline + subtle Fresnel top-edge highlight
      ctx.beginPath();
      ctx.moveTo(topV.x, topV.y);
      ctx.lineTo(rightV.x, rightV.y);
      ctx.lineTo(leftV.x, leftV.y);
      ctx.closePath();
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.86 + pulseRef.current.shock * 0.14})`;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Incoming white SOL fee beam (outer glow + razor core)
      const inGlow = ctx.createLinearGradient(0, inY, strikeX, strikeY);
      inGlow.addColorStop(0, 'rgba(255,255,255,0.04)');
      inGlow.addColorStop(0.7, 'rgba(220,240,255,0.28)');
      inGlow.addColorStop(1, 'rgba(255,255,255,0.65)');
      ctx.beginPath();
      ctx.moveTo(0, inY);
      ctx.lineTo(strikeX + 2, strikeY);
      ctx.strokeStyle = inGlow;
      ctx.lineWidth = 10 + pulseRef.current.shock * 8;
      ctx.stroke();

      const inCore = ctx.createLinearGradient(0, inY, strikeX, strikeY);
      inCore.addColorStop(0, 'rgba(255,255,255,0.25)');
      inCore.addColorStop(0.65, 'rgba(255,255,255,0.9)');
      inCore.addColorStop(1, '#FFFFFF');
      ctx.beginPath();
      ctx.moveTo(0, inY);
      ctx.lineTo(strikeX + 2, strikeY);
      ctx.strokeStyle = inCore;
      ctx.lineWidth = 2.6 + pulseRef.current.shock * 2;
      ctx.stroke();

      // Incoming SOL fee pulses travelling toward the prism
      if (!reducedMotion && Math.random() < 0.025 * motion) {
        incoming.push({ t: 0, speed: 0.024, triggered: false });
      }
      for (let i = incoming.length - 1; i >= 0; i--) {
        const inc = incoming[i];
        if (!reducedMotion) inc.t += inc.speed * motion;
        const ix = strikeX * inc.t;
        const iy = inY + (strikeY - inY) * inc.t;
        const ig = ctx.createRadialGradient(ix, iy, 1, ix, iy, 16);
        ig.addColorStop(0, 'rgba(255,255,255,1)');
        ig.addColorStop(0.4, 'rgba(180,235,255,0.55)');
        ig.addColorStop(1, 'rgba(180,235,255,0)');
        ctx.fillStyle = ig;
        ctx.beginPath();
        ctx.arc(ix, iy, 16, 0, Math.PI * 2);
        ctx.fill();

        if (inc.t >= 1) {
          pulseRef.current.shock = 1;
          (['flare', 'scatter', 'depth'] as Channel[]).forEach((ch) => {
            packets.push({ t: 0, speed: 0.022 + Math.random() * 0.008, channel: ch, size: 4.2 });
          });
          incoming.splice(i, 1);
        }
      }

      // Refraction strike starburst on left prism face
      const starR = 28 + pulseRef.current.shock * 30;
      const strikeGrad = ctx.createRadialGradient(strikeX, strikeY, 1, strikeX, strikeY, starR);
      strikeGrad.addColorStop(0, 'rgba(255,255,255,1)');
      strikeGrad.addColorStop(0.28, 'rgba(156,238,255,0.62)');
      strikeGrad.addColorStop(0.65, 'rgba(92,225,255,0.16)');
      strikeGrad.addColorStop(1, 'rgba(92,225,255,0)');
      ctx.fillStyle = strikeGrad;
      ctx.beginPath();
      ctx.arc(strikeX, strikeY, starR, 0, Math.PI * 2);
      ctx.fill();

      // Subtle crosshair diffraction spike at strike point
      ctx.strokeStyle = `rgba(255,255,255,${0.45 + pulseRef.current.shock * 0.5})`;
      ctx.lineWidth = 1;
      const spike = 12 + pulseRef.current.shock * 18;
      ctx.beginPath();
      ctx.moveTo(strikeX - spike, strikeY);
      ctx.lineTo(strikeX + spike, strikeY);
      ctx.moveTo(strikeX, strikeY - spike * 0.7);
      ctx.lineTo(strikeX, strikeY + spike * 0.7);
      ctx.stroke();

      // Left-side subtle incoming label
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(238,242,247,0.5)';
      if (width < 560) {
        ctx.fillText('TRADING FEES IN', 14, 22);
      } else {
        ctx.fillText('TRADING FEES IN (100%)', 16, Math.max(22, Math.min(h - 40, inY - 12)));
      }
    };

    const drawFlareMode = (t: number) => {
      const ptr = pointerRef.current;
      const p = pulseRef.current.flare;
      const focusX = ptr.active ? ptr.smoothX * width : width * (0.5 + Math.sin(t * 0.65) * 0.16);
      const horizonY = h * 0.78;

      // Deep furnace underglow
      const baseGrad = ctx.createRadialGradient(focusX, h * 1.05, 16, focusX, h * 0.75, width * 0.62);
      baseGrad.addColorStop(0, `rgba(255, 200, 140, ${0.32 + p * 0.35})`);
      baseGrad.addColorStop(0.32, `rgba(255, 90, 38, ${0.42 + p * 0.32})`);
      baseGrad.addColorStop(0.7, 'rgba(180, 35, 12, 0.12)');
      baseGrad.addColorStop(1, 'rgba(6, 8, 13, 0)');
      ctx.fillStyle = baseGrad;
      ctx.fillRect(0, 0, width, h);

      // Organic volumetric plasma tongues
      for (let i = 0; i < 9; i++) {
        const baseX = (width / 8) * i;
        const pull = (focusX - baseX) * 0.18;
        const sway = Math.sin(t * 2.1 + i * 1.3) * 24 + Math.cos(t * 1.3 - i) * 14;
        const peakY = h * (0.18 + (i % 3) * 0.12) - p * 42;
        const tongueW = width * 0.11;

        const tg = ctx.createLinearGradient(baseX, h, baseX + sway, peakY);
        tg.addColorStop(0, `rgba(255, 120, 48, ${0.26 + p * 0.22})`);
        tg.addColorStop(0.45, `rgba(255, 74, 28, ${0.14 + p * 0.16})`);
        tg.addColorStop(1, 'rgba(255, 90, 38, 0)');

        ctx.beginPath();
        ctx.moveTo(baseX - tongueW, h);
        ctx.quadraticCurveTo(baseX + pull * 0.5 + sway, h * 0.56, baseX + pull + sway * 0.6, peakY);
        ctx.quadraticCurveTo(baseX + tongueW * 0.6 + sway * 0.4, h * 0.62, baseX + tongueW, h);
        ctx.closePath();
        ctx.fillStyle = tg;
        ctx.fill();
      }

      // Descending token hex-shards that heat up and vaporize at the burn horizon
      if (!reducedMotion && shards.length < 9 && Math.random() < 0.04) {
        shards.push({
          x: width * (0.1 + Math.random() * 0.8),
          y: -14,
          vy: 0.48 + Math.random() * 0.55,
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 0.03,
          size: 7 + Math.random() * 6,
          heat: 0,
        });
      }

      for (let i = shards.length - 1; i >= 0; i--) {
        const sh = shards[i];
        if (!reducedMotion) {
          sh.y += sh.vy;
          sh.rot += sh.vrot;
          sh.heat = Math.max(0, Math.min(1, (sh.y - h * 0.35) / (horizonY - h * 0.35)));
        }
        ctx.save();
        ctx.translate(sh.x, sh.y);
        ctx.rotate(sh.rot);
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          const px = Math.cos(a) * sh.size;
          const py = Math.sin(a) * sh.size;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.strokeStyle = `rgba(255, ${Math.round(230 - sh.heat * 130)}, ${Math.round(230 - sh.heat * 190)}, ${0.28 + sh.heat * 0.68})`;
        ctx.fillStyle = `rgba(255, 90, 38, ${sh.heat * 0.35})`;
        ctx.lineWidth = 1.4;
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        if (sh.y >= horizonY) {
          spawnEmberBurst(sh.x, sh.y, 14, 0.95);
          shards.splice(i, 1);
        }
      }

      // Ambient rising embers
      if (!reducedMotion && Math.random() < 0.55) {
        spawnEmberBurst(Math.random() * width, h + 4, 1, 0.85);
      }

      for (let i = embers.length - 1; i >= 0; i--) {
        const em = embers[i];
        if (!reducedMotion) {
          em.vx += (focusX - em.x) * 0.00018 + Math.sin(t * 3 + i) * 0.03;
          em.x += em.vx;
          em.y += em.vy;
          em.life += 1;
        }
        const ratio = 1 - em.life / em.maxLife;
        ctx.fillStyle = `rgba(255, ${Math.round(110 + em.hot * 125 * ratio)}, ${Math.round(45 + em.hot * 110 * ratio)}, ${Math.max(0, ratio)})`;
        ctx.beginPath();
        ctx.arc(em.x, em.y, em.r * (0.4 + ratio * 0.6), 0, Math.PI * 2);
        ctx.fill();
        if (em.life >= em.maxLife) embers.splice(i, 1);
      }

      // Subtle burn-horizon telemetry line
      ctx.strokeStyle = `rgba(255, 138, 99, ${0.14 + p * 0.25})`;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(width, horizonY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(255, 138, 99, 0.55)';
      ctx.fillText('BURN LINE', width - 16, horizonY - 6);
    };

    const drawScatterMode = (t: number) => {
      const ptr = pointerRef.current;
      const p = pulseRef.current.scatter;
      const cx = width * 0.5;
      const cy = h * 0.5;
      const lx = ptr.active ? ptr.smoothX * width : cx + Math.cos(t * 0.5) * width * 0.18;
      const ly = ptr.active ? ptr.smoothY * h : cy + Math.sin(t * 0.7) * h * 0.16;

      // Subtle discovery lens glow following cursor
      const lens = ctx.createRadialGradient(lx, ly, 6, lx, ly, 150);
      lens.addColorStop(0, `rgba(92, 225, 255, ${0.16 + p * 0.14})`);
      lens.addColorStop(1, 'rgba(92, 225, 255, 0)');
      ctx.fillStyle = lens;
      ctx.fillRect(0, 0, width, h);

      // Update nodes gently
      nodes.forEach((n) => {
        if (!reducedMotion) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 24 || n.x > width - 24) n.vx *= -1;
          if (n.y < 24 || n.y > h - 24) n.vy *= -1;
          n.lit += (n.targetLit - n.lit) * 0.08;
          if (n.ring > 0.01) n.ring *= 0.93;
        }
      });

      // Constellation filaments between lit nodes & cursor lens
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        const distLens = Math.hypot(a.x - lx, a.y - ly);
        if (distLens < 135) {
          ctx.strokeStyle = `rgba(156, 238, 255, ${(1 - distLens / 135) * 0.28})`;
          ctx.beginPath();
          ctx.moveTo(lx, ly);
          ctx.lineTo(a.x, a.y);
          ctx.stroke();
        }
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 105 && (a.lit > 0.3 || b.lit > 0.3)) {
            ctx.strokeStyle = `rgba(92, 225, 255, ${(1 - d / 105) * 0.18 * Math.max(a.lit, b.lit)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Draw wallet nodes
      nodes.forEach((n) => {
        if (n.ring > 0.02) {
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r + (1 - n.ring) * 28, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(156, 238, 255, ${n.ring * 0.7})`;
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
        if (n.lit > 0.2) {
          const ng = ctx.createRadialGradient(n.x, n.y, 0.5, n.x, n.y, n.r * 4.5);
          ng.addColorStop(0, `rgba(184, 243, 255, ${0.8 * n.lit})`);
          ng.addColorStop(1, 'rgba(92, 225, 255, 0)');
          ctx.fillStyle = ng;
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r * 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle =
          n.lit > 0.35
            ? `rgba(156, 238, 255, ${0.55 + n.lit * 0.45})`
            : 'rgba(130, 148, 172, 0.38)';
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // Central PRISM Emitter core
      const coreGlow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 34 + p * 24);
      coreGlow.addColorStop(0, 'rgba(255,255,255,0.95)');
      coreGlow.addColorStop(0.35, 'rgba(92,225,255,0.55)');
      coreGlow.addColorStop(1, 'rgba(92,225,255,0)');
      ctx.fillStyle = coreGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, 34 + p * 24, 0, Math.PI * 2);
      ctx.fill();

      // Auto-fire periodic scatter photons
      if (!reducedMotion && Math.random() < 0.03) {
        fireScatterPhotons(1);
      }

      // Draw travelling bezier photons
      for (let i = photons.length - 1; i >= 0; i--) {
        const ph = photons[i];
        if (!reducedMotion) ph.t += ph.speed;
        const u = 1 - ph.t;
        const px = u * u * ph.sx + 2 * u * ph.t * ph.cx + ph.t * ph.t * ph.tx;
        const py = u * u * ph.sy + 2 * u * ph.t * ph.cy + ph.t * ph.t * ph.ty;

        // Trail
        const pt = Math.max(0, ph.t - 0.14);
        const pu = 1 - pt;
        const tx = pu * pu * ph.sx + 2 * pu * pt * ph.cx + pt * pt * ph.tx;
        const ty = pu * pu * ph.sy + 2 * pu * pt * ph.cy + pt * pt * ph.ty;
        const trGrad = ctx.createLinearGradient(tx, ty, px, py);
        trGrad.addColorStop(0, 'rgba(92,225,255,0)');
        trGrad.addColorStop(1, 'rgba(220,250,255,0.92)');
        ctx.strokeStyle = trGrad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(px, py);
        ctx.stroke();

        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(px, py, 2.4, 0, Math.PI * 2);
        ctx.fill();

        if (ph.t >= 1) {
          const target = nodes[ph.targetIdx];
          if (target) {
            target.targetLit = 1;
            target.ring = 1;
          }
          photons.splice(i, 1);
        }
      }
    };

    const drawDepthMode = (t: number) => {
      const ptr = pointerRef.current;
      const p = pulseRef.current.depth;
      const levelRatio = Math.max(0.22, Math.min(1, graduationPct / 100));
      // 100% sits 30px below the top so its label is never clipped
      const levelY = (pct: number) => 30 + (h - 30) * (1 - pct / 100);
      const surfaceY = levelY(levelRatio * 100);
      const wakeX = ptr.smoothX * width;
      const amp = 5.5 + (p + waveEnergy) * 9;

      const waveY = (x: number, phaseShift: number, freqMul: number) => {
        const distWake = Math.abs(x - wakeX);
        const wakeBoost = ptr.active ? Math.exp(-distWake / 110) * 6 * Math.sin(distWake * 0.06 - t * 6) : 0;
        return (
          surfaceY +
          Math.sin(x * 0.013 * freqMul + t * 1.65 + phaseShift) * amp +
          Math.cos(x * 0.029 * freqMul - t * 1.15 + phaseShift) * (amp * 0.42) +
          wakeBoost
        );
      };

      // Underwater refracted caustic light shafts
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= width; x += 14) ctx.lineTo(x, waveY(x, 0, 1));
      ctx.lineTo(width, h);
      ctx.closePath();
      ctx.clip();

      const deepFill = ctx.createLinearGradient(0, surfaceY, 0, h);
      deepFill.addColorStop(0, `rgba(68, 138, 255, ${0.38 + p * 0.2})`);
      deepFill.addColorStop(0.45, 'rgba(32, 74, 190, 0.42)');
      deepFill.addColorStop(1, 'rgba(9, 20, 56, 0.78)');
      ctx.fillStyle = deepFill;
      ctx.fillRect(0, surfaceY - 30, width, h - surfaceY + 40);

      for (let i = 0; i < 7; i++) {
        const sx = (width / 6) * i + Math.sin(t * 0.9 + i * 1.4) * 34;
        const cg = ctx.createLinearGradient(sx, surfaceY, sx + 55, h);
        cg.addColorStop(0, `rgba(140, 215, 255, ${0.16 + p * 0.14})`);
        cg.addColorStop(0.6, 'rgba(59, 107, 255, 0.05)');
        cg.addColorStop(1, 'rgba(59, 107, 255, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.moveTo(sx - 18, surfaceY - 10);
        ctx.lineTo(sx + 26, surfaceY - 10);
        ctx.lineTo(sx + 92, h);
        ctx.lineTo(sx + 18, h);
        ctx.closePath();
        ctx.fill();
      }

      // Rising pressurized bubbles
      bubbles.forEach((b) => {
        if (!reducedMotion) {
          b.y -= b.vy;
          b.x += Math.sin(t * 2 + b.phase) * 0.25 * b.wobble;
          if (b.y < surfaceY + 6) {
            b.y = h + 6;
            b.x = Math.random() * width;
          }
        }
        ctx.strokeStyle = 'rgba(170, 220, 255, 0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.restore();

      // Back & front layered translucent wave crests
      [
        { shift: 1.8, freq: 0.85, color: 'rgba(92, 165, 255, 0.22)', lw: 1.2 },
        { shift: 0, freq: 1, color: `rgba(176, 224, 255, ${0.78 + p * 0.22})`, lw: 2.2 },
      ].forEach((layer) => {
        ctx.beginPath();
        for (let x = 0; x <= width; x += 10) {
          const y = waveY(x, layer.shift, layer.freq);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = layer.color;
        ctx.lineWidth = layer.lw;
        ctx.stroke();
      });

      // Falling SOL deposit droplets on click / pulse
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        if (!reducedMotion) {
          d.y += d.vy;
          d.vy += 0.32;
        }
        const sy = waveY(d.x, 0, 1);
        ctx.fillStyle = '#9CEEFF';
        ctx.beginPath();
        ctx.arc(d.x, d.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
        if (d.y >= sy) {
          waveEnergy = Math.min(1.8, waveEnergy + 0.75);
          drops.splice(i, 1);
        }
      }

      // Graduation scale on the right edge
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      for (let k = 1; k <= 4; k++) {
        const pct = k * 25;
        const ty = levelY(pct);
        ctx.strokeStyle = k === 4 ? 'rgba(92, 225, 255, 0.7)' : 'rgba(255,255,255,0.32)';
        ctx.lineWidth = 1;
        ctx.setLineDash(k === 4 ? [4, 4] : []);
        ctx.beginPath();
        ctx.moveTo(k === 4 ? 0 : width - 22, ty);
        ctx.lineTo(width - 6, ty);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = k === 4 ? 'rgba(156, 238, 255, 0.95)' : 'rgba(205,220,240,0.8)';
        ctx.fillText(k === 4 ? '100% · LIQUIDITY LOCKS' : `${pct}%`, width - 28, ty - 6 + (k === 4 ? 0 : 9));
      }

      // Current water level marker
      const levelText = graduationPct > 0 ? `${graduationPct.toFixed(1)}% TO GRADUATION` : 'FILLS UP FROM THE FIRST TRADE';
      ctx.font = '700 11.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      const lw = ctx.measureText(levelText).width;
      const ly = Math.max(40, surfaceY - 34);
      ctx.fillStyle = 'rgba(6, 8, 13, 0.78)';
      ctx.strokeStyle = 'rgba(156, 238, 255, 0.6)';
      ctx.beginPath();
      ctx.roundRect(14, ly, lw + 20, 22, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#EAF8FF';
      ctx.fillText(levelText, 24, ly + 15);

      waveEnergy *= 0.96;
    };

    const frame = (nowMs: number) => {
      const t = nowMs * 0.001;
      const frames = lastMs ? Math.min(3, (nowMs - lastMs) / (1000 / 60)) : 1;
      lastMs = nowMs;
      motion = mode === 'all' ? frames * HERO_SPEED : 1;
      const ptr = pointerRef.current;
      const ease = mode === 'all' ? 1 - Math.pow(0.9, motion) : 0.1;
      ptr.smoothX += (ptr.x - ptr.smoothX) * ease;
      ptr.smoothY += (ptr.y - ptr.smoothY) * ease;

      ctx.clearRect(0, 0, width, h);
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#090e18');
      bg.addColorStop(1, '#06080d');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, h);

      if (mode === 'all') drawAllMode(t);
      else if (mode === 'flare') drawFlareMode(t);
      else if (mode === 'scatter') drawScatterMode(t);
      else drawDepthMode(t);

      const fade = Math.pow(0.94, motion);
      pulseRef.current.flare *= fade;
      pulseRef.current.scatter *= fade;
      pulseRef.current.depth *= fade;
      pulseRef.current.shock *= Math.pow(0.92, motion);

      if (!reducedMotion) {
        raf = requestAnimationFrame(frame);
      }
    };

    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      burstFnRef.current = null;
    };
  }, [mode, graduationPct, height]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current.x = (e.clientX - rect.left) / rect.width;
    pointerRef.current.y = (e.clientY - rect.top) / rect.height;
    pointerRef.current.active = true;
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
  };

  const handleClick = () => {
    const ch = mode === 'all' ? undefined : mode;
    triggerRefraction(ch);
  };

  const hintText =
    mode === 'all'
      ? 'Move your mouse to bend the light · Click to send a fee through'
      : mode === 'flare'
        ? 'Move your mouse to steer the fire · Click to set off a burn'
        : mode === 'scatter'
          ? 'Move your mouse to sweep the traders · Click to send a drop'
          : 'Move your mouse to make waves · Click to add SOL to the pool';
  const hintShort =
    mode === 'all'
      ? 'Tap to send a fee through'
      : mode === 'flare'
        ? 'Tap to set off a burn'
        : mode === 'scatter'
          ? 'Tap to send a drop'
          : 'Tap to add SOL to the pool';

  return (
    <div className="prism-stage">
      <canvas
        ref={canvasRef}
        style={{ height: `${height}px` }}
        className="prism-canvas"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={handleClick}
        aria-label="Animation of trading fees being split three ways"
      />
      <div className="stage-hint">
        <span className="hint-long">{hintText}</span>
        <span className="hint-short">{hintShort}</span>
      </div>
    </div>
  );
}
