// Site-wide behaviour (was script.js): footer year, IST clock, .reveal fade-in.
declare global { interface Window { __revealFallback?: number } }
clearTimeout(window.__revealFallback);

const yr = document.getElementById('yr');
if (yr) yr.textContent = String(new Date().getFullYear());

const clock = document.getElementById('clock');
if (clock) {
  const tick = () => {
    clock.textContent = 'Bengaluru · ' + new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false }) + ' IST';
  };
  tick();
  setInterval(tick, 30000);
}

const io = new IntersectionObserver(
  es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }),
  { threshold: 0.12 },
);
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

export {};
