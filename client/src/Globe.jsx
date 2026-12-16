import { useEffect, useRef } from 'react';

const COLORS = ['#22d3ee', '#d946ef', '#8b5cf6'];

export default function Globe() {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current, x = cv.getContext('2d');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W, H, mx = 0, my = 0, frame, visible = true;
    const count = innerWidth < 600 ? 420 : 800;
    const points = Array.from({ length: count }, (_, k) => {
      const y = 1 - 2 * (k + 0.5) / count, r = Math.sqrt(1 - y * y), a = k * 2.39996;
      return [Math.cos(a) * r, y, Math.sin(a) * r];
    });
    const stars = Array.from({ length: 120 }, () => [Math.random(), Math.random(), Math.random() * 0.03 + 0.005]);
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
      if (still) draw(0);
    };
    const move = e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; };
    function draw(t) {
      x.clearRect(0, 0, W, H);
      x.globalCompositeOperation = 'lighter';
      x.fillStyle = '#64748b';
      stars.forEach(s => x.fillRect(s[0] * W, (s[1] * H + t * s[2]) % H, 1.5, 1.5));
      const small = W < 800;
      const R = small ? Math.min(W * 0.26, 120) : Math.min(W * 0.17, H * 0.3);
      const cx = small ? W * 0.5 : W * 0.72, cy = small ? H * 0.76 : H / 2;
      const glow = x.createRadialGradient(cx, cy, 0, cx, cy, R * 1.9);
      glow.addColorStop(0, 'rgba(139,92,246,.45)'); glow.addColorStop(1, 'rgba(139,92,246,0)');
      x.fillStyle = glow; x.fillRect(0, 0, W, H);
      const a = t * 0.0003 + mx * 3, b = my * 2 + 0.3;
      points.forEach((p, k) => {
        const X = p[0] * Math.cos(a) - p[2] * Math.sin(a);
        let Z = p[0] * Math.sin(a) + p[2] * Math.cos(a);
        const Y = p[1] * Math.cos(b) - Z * Math.sin(b);
        Z = p[1] * Math.sin(b) + Z * Math.cos(b);
        const f = 3 / (3 - Z), px = cx + X * R * f, py = cy + Y * R * f;
        x.fillStyle = COLORS[k % 3];
        x.globalAlpha = 0.12; x.beginPath(); x.arc(px, py, 5 * f, 0, 7); x.fill();
        x.globalAlpha = 0.35 + (Z + 1) * 0.32; x.beginPath(); x.arc(px, py, 1.6 * f, 0, 7); x.fill();
      });
      x.globalAlpha = 1; x.lineWidth = 2; x.shadowBlur = 18;
      COLORS.forEach((c, q) => {
        const tilt = q * 1.05 - 1 + Math.sin(t * 0.0005 + q) * 0.25, u = t * 0.0012 * (q + 1);
        x.strokeStyle = x.shadowColor = c;
        x.beginPath(); x.ellipse(cx, cy, R * 1.45, R * 0.42, tilt, 0, 7); x.stroke();
        const ex = Math.cos(u) * R * 1.45, ey = Math.sin(u) * R * 0.42;
        x.fillStyle = '#fff'; x.beginPath();
        x.arc(cx + ex * Math.cos(tilt) - ey * Math.sin(tilt), cy + ex * Math.sin(tilt) + ey * Math.cos(tilt), 4, 0, 7); x.fill();
      });
      x.shadowBlur = 0; x.globalCompositeOperation = 'source-over';
    }
    const loop = t => { if (visible) draw(t); frame = requestAnimationFrame(loop); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(cv);
    size();
    addEventListener('resize', size);
    if (!still) { addEventListener('pointermove', move); frame = requestAnimationFrame(loop); }
    return () => { cancelAnimationFrame(frame); io.disconnect(); removeEventListener('resize', size); removeEventListener('pointermove', move); };
  }, []);
  return <canvas ref={ref} className="globe" aria-hidden="true" />;
}
