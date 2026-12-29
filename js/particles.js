/* ============================================================================
   LOOM HELIOSTAT — Living Dust Motes & Tapestry Stitch Particles
   ============================================================================ */
(function (global) {
  'use strict';

  const LH = global.LoomHeliostat;
  const W = LH.BOARD.WIDTH;
  const H = LH.BOARD.HEIGHT;
  const PAD = LH.BOARD.FRAME_PAD;

  class ParticleSystem {
    constructor() {
      this.dust = [];
      this.sparks = [];
      this.quality = 'high';
      this.initDust(54);
    }

    setQuality(q) {
      this.quality = q || 'high';
      const target = this.quality === 'high' ? 60 : (this.quality === 'balanced' ? 32 : 12);
      if (this.dust.length < target) {
        this.initDust(target - this.dust.length);
      } else if (this.dust.length > target) {
        this.dust.length = target;
      }
    }

    initDust(count) {
      for (let i = 0; i < count; i++) {
        this.dust.push({
          x: PAD + Math.random() * (W - PAD * 2),
          y: PAD + Math.random() * (H - PAD * 2),
          vx: (Math.random() - 0.5) * 10,
          vy: -4 - Math.random() * 8,
          r: 0.9 + Math.random() * 1.7,
          phase: Math.random() * Math.PI * 2,
          baseAlpha: 0.14 + Math.random() * 0.22
        });
      }
    }

    emitBurst(x, y, colorHex, count, speed) {
      const mul = this.quality === 'high' ? 1 : (this.quality === 'balanced' ? 0.65 : 0.35);
      const n = Math.max(4, Math.round((count || 18) * mul));
      for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.4;
        const sp = (speed || 90) * (0.45 + Math.random() * 0.85);
        this.sparks.push({
          x: x,
          y: y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          r: 1.5 + Math.random() * 2.4,
          life: 0.55 + Math.random() * 0.45,
          maxLife: 1.0,
          color: colorHex || '#ffe699',
          drag: 0.94
        });
      }
    }

    emitVictorySilk() {
      const colors = ['#ffe7a3', '#5ce5ff', '#ff75a4', '#52f2b5', '#fff8e1'];
      for (let i = 0; i < 48; i++) {
        const x = PAD + 60 + Math.random() * (W - PAD * 2 - 120);
        const y = H - PAD - 20 - Math.random() * 180;
        this.sparks.push({
          x: x,
          y: y,
          vx: (Math.random() - 0.5) * 44,
          vy: -55 - Math.random() * 110,
          r: 2 + Math.random() * 2.8,
          life: 1.6 + Math.random() * 1.4,
          maxLife: 3.0,
          color: colors[i % colors.length],
          drag: 0.985
        });
      }
    }

    emitSubtleSpark(x, y, colorHex) {
      if (this.quality === 'low' || this.sparks.length > 160) return;
      const a = Math.random() * Math.PI * 2;
      const sp = 18 + Math.random() * 34;
      this.sparks.push({
        x: x,
        y: y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        r: 1.1 + Math.random() * 1.4,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6,
        color: colorHex || '#ffe699',
        drag: 0.95
      });
    }

    update(dt) {
      // Drift ambient atelier dust motes
      for (let i = 0; i < this.dust.length; i++) {
        const p = this.dust[i];
        p.phase += dt * 1.4;
        p.x += (p.vx + Math.sin(p.phase) * 6) * dt;
        p.y += p.vy * dt;
        if (p.y < PAD) {
          p.y = H - PAD;
          p.x = PAD + Math.random() * (W - PAD * 2);
        }
        if (p.x < PAD) p.x = W - PAD;
        if (p.x > W - PAD) p.x = PAD;
      }

      // Update bursts/sparks
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life -= dt;
        if (s.life <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        const d = Math.pow(s.drag, dt * 60);
        s.vx *= d;
        s.vy *= d;
      }
    }

    render(ctx, segments) {
      // Illuminate dust motes passing near live sunbeams!
      const segs = segments || [];
      for (let i = 0; i < this.dust.length; i++) {
        const p = this.dust[i];
        let alpha = p.baseAlpha * (0.7 + 0.3 * Math.sin(p.phase));
        let color = 'rgba(242, 224, 178, ';
        let r = p.r;

        if (this.quality !== 'low' && segs.length > 0) {
          for (let j = 0; j < segs.length; j++) {
            const sg = segs[j];
            const vx = p.x - sg.x1;
            const vy = p.y - sg.y1;
            const proj = vx * sg.dx + vy * sg.dy;
            if (proj >= 0 && proj <= sg.length) {
              const dist = Math.abs(vx * -sg.dy + vy * sg.dx);
              if (dist < 24) {
                const boost = 1 - dist / 24;
                alpha = Math.min(0.95, alpha + boost * 0.72);
                const cObj = LH.COLORS[sg.color] || LH.COLORS[7];
                color = `rgba(${cObj.rgb[0]}, ${cObj.rgb[1]}, ${cObj.rgb[2]}, `;
                r = p.r * (1 + boost * 0.7);
                break;
              }
            }
          }
        }

        ctx.fillStyle = color + alpha.toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Render active sparks with soft glow
      if (this.sparks.length > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < this.sparks.length; i++) {
          const s = this.sparks[i];
          const t = LH.Math.clamp(s.life / Math.max(0.05, s.maxLife * 0.65), 0, 1);
          ctx.globalAlpha = t;
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r * (0.5 + 0.5 * t), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
  }

  LH.Particles = ParticleSystem;
})(window);
