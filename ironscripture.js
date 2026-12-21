/* IronHorn Scripture: every moving part on the page.
   One loop drives everything. Scroll position is eased rather than read raw,
   which is what makes the machinery feel heavy instead of twitchy. */
(() => {
    const $ = id => document.getElementById(id);
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const ease = t => t * t * (3 - 2 * t);
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const wide = matchMedia('(min-width: 900px) and (min-height: 600px)');

    /* ---------- Gears: data-gear="pitch radius,teeth" ---------- */
    function gearPath(r, n) {
        const add = 2 * r / n, out = r + add * .9, root = r - add * 1.1, step = 2 * Math.PI / n;
        const at = (rad, a) => `${(rad * Math.cos(a)).toFixed(2)} ${(rad * Math.sin(a)).toFixed(2)}`;
        let d = '';
        for (let i = 0; i < n; i++) {
            const a = i * step;
            d += `${i ? 'L' : 'M'}${at(root, a - step * .31)}L${at(out, a - step * .14)}L${at(out, a + step * .14)}L${at(root, a + step * .31)}`;
        }
        d += 'Z';
        const ring = (cx, cy, q) => `M${cx - q} ${cy}a${q} ${q} 0 1 0 ${2 * q} 0a${q} ${q} 0 1 0 ${-2 * q} 0Z`;
        d += ring(0, 0, r * .16);
        const holes = r > 40 ? 6 : r > 30 ? 5 : r < 20 ? 0 : 4;
        for (let i = 0; i < holes; i++) {
            const a = i * 2 * Math.PI / holes;
            d += ring(+(r * .52 * Math.cos(a)).toFixed(2), +(r * .52 * Math.sin(a)).toFixed(2), +(r * .19).toFixed(2));
        }
        if (!holes) d += ring(0, 0, r * .55) + ring(0, 0, r * .4);
        return d;
    }
    document.querySelectorAll('[data-gear]').forEach(p => p.setAttribute('d', gearPath(...p.dataset.gear.split(',').map(Number))));

    /* ---------- Navigation ---------- */
    const bar = $('bar'), button = $('menu-button'), pinion = $('pinion');
    const links = [...document.querySelectorAll('#menu a')];
    const sections = links.map(a => document.querySelector(a.hash));
    const toned = [...document.querySelectorAll('[data-tone]')];
    const setMenu = open => { bar.classList.toggle('menu-open', open); button.setAttribute('aria-expanded', open); button.textContent = open ? 'Close' : 'Menu'; };
    button.addEventListener('click', () => setMenu(!bar.classList.contains('menu-open')));
    links.forEach(a => a.addEventListener('click', () => setMenu(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape' && bar.classList.contains('menu-open')) { setMenu(false); button.focus(); } });

    /* ---------- Layout, measured only when it changes ---------- */
    let vh, vw, tops, stops, end, foundryTop, foundryRun;
    function measure() {
        document.documentElement.classList.toggle('travels', wide.matches && !still.matches);
        vh = innerHeight; vw = document.documentElement.clientWidth;
        const y = scrollY, top = el => el.getBoundingClientRect().top + y;
        tops = sections.map(top);
        end = document.documentElement.scrollHeight - vh;
        stops = links.map((a, i) => {
            const b = a.getBoundingClientRect();
            return vw >= 900 ? b.left + b.width / 2 : 30 + (vw - 60) * i / (links.length - 1);
        });
        foundryTop = tops[3]; foundryRun = $('foundry').offsetHeight - vh;
        dirty = true;
    }

    /* ---------- Foundry lattice: melted, assembled, lit ---------- */
    const NS = 'http://www.w3.org/2000/svg', lattice = $('lattice'), cells = [], rays = [];
    const make = (parent, tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return parent.appendChild(e); };
    const R = 25, noise = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
    for (let i = 0; i < 18; i++) {
        const a = i * Math.PI / 9;
        rays.push(make(lattice, 'path', { class: 'ray', d: `M${Math.cos(a) * 126} ${Math.sin(a) * 126}L${Math.cos(a) * (i % 2 ? 150 : 176)} ${Math.sin(a) * (i % 2 ? 150 : 176)}` }));
    }
    for (let q = -2, i = 0; q <= 2; q++) for (let r = -2; r <= 2; r++) {
        if (Math.abs(q + r) > 2) continue;
        const pts = [...Array(6)].map((_, k) => { const a = Math.PI / 3 * k + Math.PI / 6; return `${(R * Math.cos(a)).toFixed(2)},${(R * Math.sin(a)).toFixed(2)}`; }).join(' ');
        cells.push({
            el: make(lattice, 'polygon', { points: pts }),
            x: R * Math.sqrt(3) * (q + r / 2), y: R * 1.5 * r, ring: Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)),
            fx: (noise(i) - .5) * 480, fy: (noise(i + 40) - .5) * 230, turn: (noise(i + 80) - .5) * 260, late: noise(i + 120) * .35
        });
        i++;
    }
    const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',');
    function drawLattice(p, time) {
        const join = clamp((p - .1) / .5), lit = ease(clamp((p - .68) / .3));
        for (const c of cells) {
            const t = ease(clamp((join - c.late) / .65)), f = 1 - t;
            const bob = still.matches ? 0 : Math.sin(time / 1300 + c.turn) * 5 * f;
            c.el.setAttribute('transform', `translate(${(c.x + (c.fx - c.x) * f).toFixed(1)} ${(c.y + (c.fy - c.y) * f + bob).toFixed(1)}) rotate(${(c.turn * f).toFixed(1)}) scale(${(.94 - .2 * f).toFixed(3)})`);
            const on = clamp(lit * 3 - c.ring), heat = Math.max(f * .8, on);
            c.el.setAttribute('fill', `rgba(${mix([200, 82, 38], [236, 178, 84], on)},${(heat * (c.ring ? .75 : 1)).toFixed(2)})`);
            c.el.setAttribute('stroke', `rgb(${mix([233, 222, 196], [232, 140, 60], Math.max(f, on))})`);
        }
        rays.forEach(r => r.style.opacity = clamp(lit * 3 - 2));
    }

    /* ---------- Protractor behind SERAPHIM-01 ---------- */
    const arc = (r, a) => [r * Math.sin(a * Math.PI / 180), -r * Math.cos(a * Math.PI / 180)].map(v => v.toFixed(1)).join(' ');
    let ticks = `M${arc(600, -30)}A600 600 0 0 1 ${arc(600, 30)}`;
    for (let a = -30; a <= 30; a++) ticks += `M${arc(600, a)}L${arc(a % 10 ? a % 5 ? 608 : 616 : 628, a)}`;
    make($('protractor'), 'path', { d: ticks });

    /* ---------- Falling fragments and the ash crust ---------- */
    for (let i = 0; i < 13; i++) {
        const t = i / 13, s = 4 + noise(i + 7) * 11, x = 180 - 190 * t + (noise(i) - .5) * 120, y = -285 + 235 * t + (noise(i + 20) - .5) * 60;
        make($('debris'), 'path', { d: `M0 ${-s}L${s * .8} ${s * .3}L${-s * .5} ${s * .7}Z`, transform: `translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${(noise(i + 50) * 360).toFixed(0)})` });
    }
    let crust = 'M0 60H1440V30';
    for (let x = 1440, i = 0; x > 0; i++) { x -= 18 + noise(i + 200) * 46; crust += `L${Math.max(0, x).toFixed(0)} ${(8 + noise(i + 300) * 46).toFixed(0)}`; }
    make($('crust'), 'path', { d: crust + 'Z' });

    /* ---------- Which drawings are on screen ---------- */
    const visible = new Set();
    const watcher = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? visible.add(e.target.id) : visible.delete(e.target.id)));
    sections.forEach(s => watcher.observe(s));
    const drawer = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); drawer.unobserve(e.target); } }), { threshold: .3 });
    const beginDrawing = () => document.querySelectorAll('.draw').forEach(s => drawer.observe(s));

    /* ---------- SERAPHIM-01: a spring that never quite settles ---------- */
    const witness = $('witness'), leanEl = $('lean'), degrees = $('degrees');
    let lean = 0, spin = 0, shown = '';
    witness.addEventListener('click', e => {
        const b = witness.getBoundingClientRect();
        const side = e.detail === 0 ? (lean < 0 ? 1 : -1) : (e.clientX < b.left + b.width / 2 ? 1 : -1);
        if (still.matches) { lean = side * 9; drawLean(); } else spin += side * 46;
    });
    function drawLean() {
        leanEl.setAttribute('transform', `rotate(${lean.toFixed(2)})`);
        const text = Math.abs(lean).toFixed(1) + '°';
        if (text !== shown) degrees.textContent = shown = text;
    }

    /* ---------- The loop ---------- */
    const wind = $('wind-speed'), flight = $('flight'), flightLength = flight.getTotalLength();
    const core = $('warden-core'), hull = $('warden-hull');
    let y = scrollY, gust = wind.value / 100, angle = 14, drift = 0, last = 0, dirty = true, start = Infinity;

    function onScroll() {
        // The pinion rolls without slipping: distance travelled / radius = angle turned
        const line = y + 1;
        let i = 0; while (i < tops.length - 1 && line >= tops[i + 1] - vh * .35) i++;
        const from = i ? tops[i] - vh * .35 : 0, to = i < tops.length - 1 ? tops[i + 1] - vh * .35 : end + 1;
        const f = clamp((line - from) / (to - from));
        const x = i < tops.length - 1 ? stops[i] + (stops[i + 1] - stops[i]) * ease(f) : stops[i] + Math.min(28, vw - stops[i] - 26) * f;
        pinion.style.transform = `translateX(${x.toFixed(2)}px) rotate(${(-x / 18 * 180 / Math.PI + 90).toFixed(2)}deg)`;
        links.forEach((a, k) => k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
        let tone = 'parchment';
        for (const s of toned) { const b = s.getBoundingClientRect(); if (b.top <= 40 && b.bottom > 40) tone = s.dataset.tone; }
        bar.classList.toggle('on-soot', tone === 'soot');

        if (document.documentElement.classList.contains('travels')) {
            const p = clamp((y - foundryTop) / foundryRun), n = p * 2, k = Math.min(1, Math.floor(n));
            // Each machine rests in place before the line moves on
            const slide = k + ease(clamp((n - k - .22) / .56));
            $('line').style.transform = `translateX(${(-slide * 100).toFixed(3)}%)`;
            forge = p;
        } else {
            $('line').style.transform = '';
            const b = lattice.getBoundingClientRect();
            forge = still.matches ? 1 : clamp((vh - b.top) / (vh * .75));
        }
    }
    let forge = 0;

    function frame(now) {
        const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
        const calm = still.matches, target = scrollY, before = y;
        y = calm || Math.abs(target - y) < .3 ? target : y + (target - y) * (1 - Math.exp(-dt * 11));
        if (y !== before || dirty) { onScroll(); dirty = false; if (calm) drawLattice(forge, now); }

        if (visible.has('hero')) {
            const intro = calm ? 1 : 1 - Math.pow(1 - clamp((now - start) / 1700), 4);
            const apart = (1 - intro) * 150 + (calm ? 0 : clamp(y / vh) * 120), sway = calm ? 0 : Math.sin(now / 1900) * 5;
            core.setAttribute('transform', `translate(${(apart * .87).toFixed(2)} ${(-apart * .5 + sway).toFixed(2)})`);
            hull.setAttribute('transform', `translate(${(-(1 - intro) * 60).toFixed(2)} ${((1 - intro) * 34).toFixed(2)})`);
        }
        if (!calm) {
            gust += (wind.value / 100 - gust) * (1 - Math.exp(-dt * 1.4)); // the rotor has weight
            const titan = visible.has('wind-turbine'), files = visible.has('dossiers');
            if (titan || files) { angle += dt * gust * 150; drift -= dt * gust * 260; }
            if (titan) { $('rotor').setAttribute('transform', `rotate(${angle.toFixed(2)})`); $('wind').style.strokeDashoffset = drift.toFixed(1); }
            if (files) {
                const a = angle * .35;
                turnGears(a);
                $('wind-feed').style.strokeDashoffset = $('current').style.strokeDashoffset = (drift * .6).toFixed(1);
                const c = (now / 6500) % 1, t = c < .6 ? c / .6 * .6 : c < .78 ? .6 + Math.pow((c - .6) / .18, 1.8) * .4 : 1;
                const q = flight.getPointAtLength(t * flightLength), q0 = flight.getPointAtLength(Math.max(0, t * flightLength - 2));
                $('flyer').setAttribute('transform', `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) rotate(${(Math.atan2(q.y - q0.y, q.x - q0.x) * 180 / Math.PI).toFixed(1)})`);
                $('flyer').style.opacity = c < .05 ? c / .05 : c > .78 ? clamp((.86 - c) / .08) : 1;
            }
            if (visible.has('foundry')) drawLattice(forge, now);
            if (visible.has('scripture')) {
                const rest = Math.sin(now / 1700) * 2.6 + Math.sin(now / 1030 + 1) * 1.5;
                spin += ((rest - lean) * 9 - spin * 1.5) * dt; lean = clamp(lean + spin * dt, -24, 24);
                drawLean();
            }
        }
        requestAnimationFrame(frame);
    }

    /* Meshing: turn ratios follow tooth counts, phases put a tooth into each gap */
    const deg = Math.PI / 180, spots = [[130, 122, 33], [217.68, 101.76, 12], [278.2, 134, 22]];
    const mesh = (a, A, B) => { const th = Math.atan2(B[1] - A[1], B[0] - A[0]) / deg; return th + 180 + 180 / B[2] - (a - th) * A[2] / B[2]; };
    function turnGears(a) {
        const b = mesh(a, spots[0], spots[1]), c = mesh(b, spots[1], spots[2]);
        [a, b, c].forEach((v, i) => $('g' + (i + 1)).setAttribute('transform', `rotate(${(v % 360).toFixed(2)})`));
    }

    turnGears(0); drawLattice(still.matches ? 1 : 0, 0);
    new ResizeObserver(measure).observe(document.body);
    addEventListener('resize', measure); still.addEventListener('change', measure);
    document.fonts?.ready.then(measure);
    measure(); requestAnimationFrame(frame);

    // In the installed app the first drawing waits until the doors part (app.js sends this)
    const begin = () => { start = performance.now(); beginDrawing(); };
    if (document.documentElement.classList.contains('opening')) addEventListener('doors-part', begin, { once: true });
    else begin();
})();
