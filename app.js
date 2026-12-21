/* The installed app: offline copy, and the doors that open onto the homepage.
   In a browser tab only the first part runs. */
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}

(() => {
    const root = document.documentElement;
    if (!root.classList.contains('opening')) return;

    const doors = document.getElementById('doors'), pinion = document.getElementById('pinion');
    const upper = doors.querySelector('.upper'), lower = doors.querySelector('.lower');
    const slot = doors.querySelector('.slot'), driver = doors.querySelector('.driver');
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const ease = t => t * t * (3 - 2 * t);

    /* ---------- The window's own title bar follows the doors, then the navigation ---------- */
    const bar = document.getElementById('bar'), tint = document.head.appendChild(document.createElement('meta'));
    const paint = () => tint.content = getComputedStyle(root).getPropertyValue(root.classList.contains('opening') || bar.classList.contains('on-soot') ? '--soot' : '--parchment').trim();
    tint.name = 'theme-color'; paint();
    new MutationObserver(paint).observe(bar, { attributes: true, attributeFilter: ['class'] });

    /* ---------- Racks: cut to the same module as the gear, a tooth on the centre line ---------- */
    let radius, pitch, width;
    function cut() {
        const m = driver.getBoundingClientRect().width / 24;
        radius = 9 * m; pitch = Math.PI * m; width = innerWidth;
        const span = upper.offsetWidth;
        for (const door of [upper, lower]) {
            const down = door === upper, base = down ? 0 : 2 * m, tip = down ? 2 * m : 0, middle = down ? span - width / 2 : width / 2;
            let d = '';
            for (let i = Math.ceil(-middle / pitch); middle + i * pitch <= span; i++) {
                const x = middle + i * pitch;
                d += `M${(x - pitch * .31).toFixed(2)} ${base}L${(x - pitch * .14).toFixed(2)} ${tip}H${(x + pitch * .14).toFixed(2)}L${(x + pitch * .31).toFixed(2)} ${base}Z`;
            }
            door.querySelector('path').setAttribute('d', d);
        }
    }

    /* ---------- What the homepage needs before it is shown ---------- */
    let ready = 0;
    const needs = [...document.querySelectorAll('.warden image')].map(i => { const img = new Image(); img.src = i.getAttribute('href'); return img.decode(); });
    needs.push(document.fonts.load('600 1em Cinzel'), document.fonts.load('500 1em "Cormorant Garamond"'), document.fonts.load('1em "IBM Plex Mono"'));
    needs.forEach(p => p.catch(() => {}).then(() => ready++));
    const patience = 4000; // on a dead connection, open anyway

    const part = () => dispatchEvent(new Event('doors-part'));
    const finish = () => { root.classList.remove('opening'); doors.remove(); paint(); removeEventListener('resize', cut); };

    if (calm) {
        const opened = performance.now();
        (function wait(now) {
            if (now - opened < 700 || (ready < needs.length && now - opened < patience)) return requestAnimationFrame(wait);
            part(); finish();
        })(opened);
        return;
    }

    /* ---------- The run: ratchet the name into line, then drive the doors apart ---------- */
    const TEETH = 9, CLICK = 165, HOLD = 380, PART = 1150, FLY = 750;
    let teeth = 0, clicked = 0, held = 0, parted = 0, flown = 0, from, angle = 0, hurry = false;
    const skip = () => hurry = true;
    addEventListener('pointerdown', skip, { once: true });
    addEventListener('keydown', skip, { once: true });
    addEventListener('resize', cut);

    const turn = shift => {
        upper.style.transform = `translateX(${shift.toFixed(2)}px)`;
        lower.style.transform = `translateX(${(-shift).toFixed(2)}px)`;
        angle = shift / radius * 180 / Math.PI; // rolls without slipping
    };

    cut();
    const begun = performance.now();
    requestAnimationFrame(function run(now) {
        if (!parted) {
            // One click per tooth, and never further than what has actually loaded
            const allowed = now - begun > patience ? TEETH : Math.floor(ready / needs.length * TEETH);
            clicked ||= now;
            if (teeth < TEETH && now - clicked >= CLICK) { teeth++; clicked = now; }
            const f = teeth < allowed ? ease(clamp((now - clicked) / (CLICK * .8))) : 0;
            if (teeth >= allowed) clicked = now;
            turn((TEETH - teeth - f) * pitch);
            if (teeth === TEETH) { held ||= now; if (now - held > HOLD) parted = now; }
            if (hurry && ready === needs.length) parted = now;
            if (parted) { teeth = TEETH; part(); }
        }
        if (parted) {
            // A small recoil, then away
            const t = clamp((now - parted) / PART), shift = -t * t * (1.6 * t - .6) * (width + pitch * 2);
            slot.style.opacity = 1 - ease(clamp((t - .3) / .3));
            if (!flown) {
                turn(shift);
                driver.style.transform = `rotate(${angle.toFixed(2)}deg)`;
                // Once both edges are past the gear it is free to leave
                if (-shift > width / 2 + radius * 1.3) { flown = now; from = { angle }; if (bar.classList.contains('on-soot')) driver.style.color = 'var(--bone)'; }
            } else {
                upper.style.transform = `translateX(${shift.toFixed(2)}px)`;
                lower.style.transform = `translateX(${(-shift).toFixed(2)}px)`;
                // It rolls home to the navigation rack and lands in phase with the pinion there
                const p = clamp((now - flown) / FLY), e = 1 - Math.pow(1 - p, 3), b = pinion.getBoundingClientRect();
                const seat = new DOMMatrix(getComputedStyle(pinion).transform);
                const rest = Math.atan2(seat.b, seat.a) * 180 / Math.PI;
                const target = rest + 20 * Math.round((from.angle - 300 - rest) / 20);
                const dx = b.left + b.width / 2 - innerWidth / 2, dy = b.top + b.height / 2 - innerHeight / 2;
                const scale = 48 / (radius / 9 * 24);
                driver.style.transform = `translate(${(dx * ease(p)).toFixed(2)}px, ${(dy * e).toFixed(2)}px) scale(${(1 + (scale - 1) * e).toFixed(4)}) rotate(${(from.angle + (target - from.angle) * e).toFixed(2)}deg)`;
                if (p === 1 && t === 1) return finish();
            }
        } else driver.style.transform = `rotate(${angle.toFixed(2)}deg)`;
        requestAnimationFrame(run);
    });
})();
