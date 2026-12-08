/* ============ Pimple Zen — utils & effects ============ */

const U = {
  TAU: Math.PI * 2,
  rand(a, b) { return a + Math.random() * (b - a); },
  randi(a, b) { return Math.floor(U.rand(a, b + 1)); },
  pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; },
  clamp(v, a, b) { return v < a ? a : v > b ? b : v; },
  lerp(a, b, t) { return a + (b - a) * t; },
  dist(ax, ay, bx, by) { const dx = ax - bx, dy = ay - by; return Math.sqrt(dx * dx + dy * dy); },
  easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); },
};

class Floaters {
  constructor() { this.list = []; }
  add(x, y, text, color = '#fff', size = 18) {
    this.list.push({ x, y, text, color, size, age: 0, life: 1.05, vx: U.rand(-6, 6), vy: U.rand(-46, -34) });
  }
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const f = this.list[i];
      f.age += dt;
      if (f.age >= f.life) { this.list.splice(i, 1); continue; }
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.vy *= (1 - 1.6 * dt);
    }
  }
  draw(ctx) {
    for (const f of this.list) {
      const t = f.age / f.life;
      const a = t < 0.15 ? t / 0.15 : 1 - (t - 0.15) / 0.85;
      const scale = t < 0.12 ? U.lerp(1.6, 1, U.easeOutCubic(t / 0.12)) : 1;
      ctx.save();
      ctx.globalAlpha = U.clamp(a, 0, 1);
      ctx.translate(f.x, f.y);
      ctx.scale(scale, scale);
      ctx.font = `800 ${f.size}px -apple-system, "Segoe UI", sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(20,10,5,0.55)';
      ctx.strokeText(f.text, 0, 0);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, 0, 0);
      ctx.restore();
    }
  }
}

class Rings {
  constructor() { this.list = []; }
  add(x, y, r0, r1, color, width = 3, life = 0.4) {
    this.list.push({ x, y, r0, r1, color, width, age: 0, life });
  }
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const r = this.list[i];
      r.age += dt;
      if (r.age >= r.life) this.list.splice(i, 1);
    }
  }
  draw(ctx) {
    for (const r of this.list) {
      const t = r.age / r.life;
      const rad = U.lerp(r.r0, r.r1, U.easeOutCubic(t));
      ctx.save();
      ctx.globalAlpha = (1 - t) * 0.9;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = r.width * (1 - t * 0.7);
      ctx.beginPath();
      ctx.arc(r.x, r.y, rad, 0, U.TAU);
      ctx.stroke();
      ctx.restore();
    }
  }
}

class Particles {
  constructor() { this.list = []; }

  /* Goo burst for a pop. kind: 'whitehead' | 'blackhead' | 'cyst' | 'ingrown' */
  burst(x, y, count, colors, power = 1) {
    for (let i = 0; i < count; i++) {
      const ang = U.rand(0, U.TAU);
      const sp = U.rand(40, 240) * power;
      this.list.push({
        type: 'goo',
        x, y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp - U.rand(20, 90) * power,
        r: U.rand(1.6, 5.2) * (0.8 + power * 0.3),
        color: U.pick(colors),
        age: 0,
        life: U.rand(0.5, 1.0),
        squash: 0,
      });
    }
    // fine mist
    for (let i = 0; i < Math.floor(count * 0.4); i++) {
      const ang = U.rand(0, U.TAU);
      const sp = U.rand(15, 70) * power;
      this.list.push({
        type: 'mist',
        x: x + U.rand(-4, 4), y: y + U.rand(-4, 4),
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp - 24,
        r: U.rand(4, 11),
        color: 'rgba(255,244,228,',
        age: 0,
        life: U.rand(0.5, 0.9),
      });
    }
  }

  /* Tiny drips when over-strained or under-released */
  drip(x, y, color, n = 3) {
    for (let i = 0; i < n; i++) {
      this.list.push({
        type: 'goo',
        x: x + U.rand(-3, 3), y: y + U.rand(-2, 4),
        vx: U.rand(-14, 14),
        vy: U.rand(6, 40),
        r: U.rand(1.2, 2.8),
        color,
        age: 0,
        life: U.rand(0.4, 0.8),
      });
    }
  }

  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const p = this.list[i];
      p.age += dt;
      if (p.age >= p.life) { this.list.splice(i, 1); continue; }
      if (p.type === 'goo') {
        p.vy += 420 * dt;           // gravity
        p.vx *= (1 - 2.2 * dt);     // air drag
        p.squash = U.clamp(Math.abs(p.vy) / 400, 0, 0.6);
      } else {
        p.vy -= 14 * dt;            // mist rises
        p.vx *= (1 - 1.4 * dt);
        p.r += 9 * dt;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  draw(ctx) {
    for (const p of this.list) {
      const t = p.age / p.life;
      ctx.save();
      if (p.type === 'goo') {
        ctx.globalAlpha = t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
        ctx.fillStyle = p.color;
        ctx.translate(p.x, p.y);
        const s = 1 + p.squash;
        ctx.scale(1 / Math.sqrt(s), s);   // stretch along motion
        ctx.beginPath();
        ctx.arc(0, 0, p.r * (1 - t * 0.25), 0, U.TAU);
        ctx.fill();
      } else {
        ctx.globalAlpha = (1 - t) * 0.16;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, p.color + '1)');
        g.addColorStop(1, p.color + '0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, U.TAU);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}

/* Slow out-of-focus background specks for depth */
class Bokeh {
  constructor(n = 20) {
    this.items = [];
    for (let i = 0; i < n; i++) {
      this.items.push({
        x: Math.random(), y: Math.random(),
        r: U.rand(18, 70),
        a: U.rand(0.02, 0.06),
        vy: U.rand(0.004, 0.014),
        vx: U.rand(-0.004, 0.004),
        hue: U.pick(['255,205,170', '155,232,201', '255,235,210']),
        phase: U.rand(0, U.TAU),
      });
    }
  }
  update(dt) {
    for (const b of this.items) {
      b.y -= b.vy * dt;
      b.x += b.vx * dt;
      if (b.y < -0.15) { b.y = 1.15; b.x = Math.random(); }
      if (b.x < -0.15) b.x = 1.15;
      if (b.x > 1.15) b.x = -0.15;
    }
  }
  draw(ctx, W, H, time) {
    for (const b of this.items) {
      const wob = 1 + Math.sin(time * 0.4 + b.phase) * 0.12;
      const x = b.x * W, y = b.y * H, r = b.r * wob;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(${b.hue},${b.a})`);
      g.addColorStop(1, `rgba(${b.hue},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, U.TAU);
      ctx.fill();
    }
  }
}
