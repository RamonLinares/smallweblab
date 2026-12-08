"use strict";

class ExtractionView {
  constructor(canvas, face) {
    this.canvas = canvas;
    this.face = face;
    this.ctx = canvas.getContext("2d");
  }

  prepare() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.round(rect.width * dpr);
    const height = Math.round(rect.height * dpr);
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.ctx.clearRect(0, 0, rect.width, rect.height);
    return rect;
  }

  path(points) {
    const c = this.ctx;
    c.beginPath();
    points.forEach(({x, y}, i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
  }

  bead(x, y, rx, ry, light, middle, dark, rotation = 0) {
    const c = this.ctx;
    c.save();
    c.translate(x, y);
    c.rotate(rotation);
    c.scale(rx, ry);
    const shade = c.createRadialGradient(-0.3, -0.5, 0.06, 0, 0, 1);
    shade.addColorStop(0, light);
    shade.addColorStop(0.65, middle);
    shade.addColorStop(1, dark);
    c.fillStyle = shade;
    c.beginPath();
    c.arc(0, 0, 1, 0, 2 * Math.PI);
    c.fill();
    c.restore();
  }

  // The pore sets the direction. Each newly expressed section pushes the
  // leading end farther along a small natural curl on the skin.
  shape(spot, volume, settle = 0) {
    const {origin, kind, id} = spot;
    const sign = id % 2 ? -1 : 1;
    const height = kind === "deep" ? 22 : kind === "pearl" ? 19 : 26;
    const width = kind === "deep" ? 9 : kind === "pearl" ? 15 : 12;
    const lean = ((id * 19) % 31 - 15) * Math.PI / 180;
    return Array.from({length: 33}, (_, i) => {
      const t = volume * i / 32;
      const x = sign * (width * t * t + 3.8 * Math.sin(2.4 * Math.PI * t));
      const y = -height * Math.sin(1.95 * t) + 10 * t * t * t;
      return {
        x: origin.x + x * Math.cos(lean) - y * Math.sin(lean) + sign * 5 * settle,
        y: origin.y + y * Math.cos(lean) + x * Math.sin(lean) + 7 * settle
      };
    });
  }

  drawStrand(points, kind, opacity) {
    const c = this.ctx;
    const thickness = kind === "deep" ? 6.6 : kind === "pearl" ? 9.2 : 8.2;
    c.save();
    c.globalAlpha = opacity;
    c.lineCap = "round";
    c.lineJoin = "round";
    const first = points[0];
    const last = points[points.length-1];
    const length = Math.hypot(last.x-first.x, last.y-first.y);
    const tension = 1 - Math.min(0.20, length / 420);
    const widths = points.map((_, i) => {
      const t = i / (points.length-1);
      const body = 0.63 + 0.43 * Math.sin(Math.PI * t)
        + 0.14 * Math.sin(t * Math.PI * 4 - 0.6);
      return thickness * tension * body;
    });
    // Build a soft, uneven silhouette with a narrow neck at the pore.
    const left = [];
    const right = [];
    points.forEach((point, i) => {
      const before = points[Math.max(0,i-1)];
      const after = points[Math.min(points.length-1,i+1)];
      const dx = after.x - before.x;
      const dy = after.y - before.y;
      const span = Math.hypot(dx,dy) || 1;
      const radius = widths[i] / 2;
      const nx = -dy / span * radius;
      const ny = dx / span * radius;
      left.push({x:point.x+nx, y:point.y+ny});
      right.push({x:point.x-nx, y:point.y-ny});
    });
    this.path([...left, ...right.reverse()]);
    c.closePath();
    c.shadowColor = "#75452d77";
    c.shadowBlur = 2.5;
    c.shadowOffsetY = 2.5;
    c.fillStyle = "#f3e5c6";
    c.strokeStyle = "#bda586";
    c.lineWidth = 1.15;
    c.stroke();
    c.fill();
    c.shadowColor = "transparent";
    const highlight = points.map(({x,y}) => ({x:x-0.65,y:y-0.75}));
    this.path(highlight);
    c.strokeStyle = "#fffdf2";
    c.lineWidth = thickness * tension * 0.44;
    c.stroke();
    const neck = widths[0] / 2;
    this.bead(first.x, first.y, neck, neck * 0.82, "#fff9e6", "#f7eacb", "#d0b998");
    const cap = widths[widths.length-1] / 2;
    this.bead(last.x,last.y,cap*1.17,cap,"#fffdf3","#fbf1d8","#d2bd9a");
    c.restore();
  }

  drawSkin(spot, force) {
    const {x, y} = spot.origin;
    const c = this.ctx;
    const radius = spot.kind === "deep" ? 6.3 : 8;
    const remaining = 1 - spot.volume;
    c.save();
    c.translate(x,y);
    c.rotate(spot.angle || 0);
    for (const sign of [-1,1]) {
      const dent = c.createRadialGradient(sign*10,2,1, sign*10,2,12);
      dent.addColorStop(0, "rgba(132,70,48," + force * 0.37 + ")");
      dent.addColorStop(1, "rgba(132,70,48,0)");
      c.fillStyle = dent;
      c.fillRect(sign*10-12,-10,24,24);
    }
    this.bead(0,0,radius*(0.65+0.35*remaining)*(1+0.15*force),
      radius*(0.25+0.7*remaining)*(1-0.30*force),
      "#ffd4a2", "#e7a079", "#bf7b5d");
    this.bead(0,-0.5,2.1+force,1.3+force*0.4,
      spot.kind === "deep" ? "#96624d" : "#f8e6c6", "#b98160", "#d39972");
    c.restore();
  }

  fingertip(force) {
    const c = this.ctx;
    c.save();
    c.rotate(0.27);
    c.scale(1+0.09*force,1-0.15*force);
    const skin = c.createLinearGradient(0,-8,0,9);
    skin.addColorStop(0,"#ffe2c3");
    skin.addColorStop(0.36,"#f6c6a5");
    skin.addColorStop(0.8,"#e3a281");
    skin.addColorStop(1,"#be8269");
    c.fillStyle = skin;
    c.beginPath();
    c.moveTo(1,-2);
    c.bezierCurveTo(2,-9,16,-10,30,-5);
    c.bezierCurveTo(36,-2,32,8,26,9);
    c.bezierCurveTo(15,9,-2,6,1,-2);
    c.fill();
    this.bead(11,-3.3,7.6,3.8,"#fff0dc","#efc8b1","#ce9a84",-0.04);
    c.restore();
  }

  drawTool(spot, force) {
    const c = this.ctx;
    const lift = 1-force;
    c.save();
    c.translate(spot.center.x, spot.center.y);
    c.rotate(spot.angle);
    c.shadowColor = "rgba(98,58,43,.35)";
    c.shadowBlur = 1.4 + 2.4*lift;
    c.shadowOffsetY = 1.5 + 2.8*lift;
    if (spot.tool === "loop") {
      c.rotate(-0.43);
      c.scale(1,1-0.12*force);
      c.lineCap = "round";
      this.path([{x:0,y:8}, {x:0,y:25}]);
      c.strokeStyle = "#7b8078";
      c.lineWidth = 3.8;
      c.stroke();
      this.path([{x:0,y:23}, {x:0,y:39}]);
      c.strokeStyle = "#8aae96";
      c.lineWidth = 6;
      c.stroke();
      c.beginPath();
      c.ellipse(0,0,8.4,10.6,0,0,2*Math.PI);
      c.strokeStyle = "#726d64";
      c.lineWidth = 3;
      c.stroke();
      c.shadowColor = "transparent";
      c.strokeStyle = "#eeeae0";
      c.lineWidth = 1.45;
      c.stroke();
    } else {
      for (const sign of [-1,1]) {
        c.save();
        c.scale(sign,1);
        c.translate(spot.gap,2);
        if (spot.tool === "swabs") {
          this.path([{x:5,y:2}, {x:30,y:12}]);
          c.lineWidth = 3.4;
          c.lineCap = "round";
          c.strokeStyle = "#a591bc";
          c.stroke();
          this.bead(6,1,7.8,4.7,"#fff","#f4f0e9","#c2bcb5",0.31);
        } else {
          this.fingertip(force);
        }
        c.restore();
      }
    }
    c.restore();
  }

  drawLens(spot, rect, points, opacity, strength) {
    const c = this.ctx;
    const radius = Math.max(36, Math.min(62, rect.width * 0.12));
    const origin = spot.origin;
    const left = origin.x > rect.width/2;
    const x = left ? radius+15 : rect.width-radius-15;
    const y = radius + 55;
    const tip = points[points.length-1];
    const scale = Math.min(2.55, radius * 1.47 / (Math.hypot(tip.x-origin.x,tip.y-origin.y) + 10));
    c.save();
    c.beginPath();
    c.arc(x, y, radius + 3, 0, Math.PI*2);
    c.fillStyle = "#fff9ee";
    c.fill();
    c.strokeStyle = "#514457";
    c.lineWidth = 1.4;
    c.stroke();
    c.beginPath();
    c.arc(x, y, radius, 0, Math.PI*2);
    c.clip();
    c.translate(x, y);
    c.scale(scale, scale);
    c.translate(-(origin.x+tip.x)/2, -(origin.y+tip.y)/2);
    const face = this.face.getBoundingClientRect();
    c.fillStyle = "#ddcfe9";
    c.fillRect(0,0,rect.width,rect.height);
    if (this.face.naturalWidth) c.drawImage(this.face,face.left-rect.left,face.top-rect.top,face.width,face.height);
    this.drawSkin(spot, strength);
    this.drawTool(spot, strength);
    this.drawStrand(points, spot.kind, opacity);
    c.restore();
    return {x, y: y + radius - 4};
  }

  drawResting(spot) {
    this.drawStrand(this.shape(spot, spot.volume), spot.kind, Math.min(1,spot.volume*18));
  }

  drawPress(spot, rect, settle = 0) {
    const force = Math.min(1, spot.force) * (1-settle);
    const volume = Math.max(spot.volume, force * 0.11);
    const points = this.shape(spot, volume, settle);
    const opacity = Math.min(1, volume*18) * (1 - settle ** 3);
    this.drawSkin(spot, force);
    this.drawTool(spot, force);
    this.drawStrand(points, spot.kind, opacity);
    return this.drawLens(spot, rect, points, opacity, force);
  }
}
