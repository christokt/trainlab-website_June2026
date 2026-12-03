// Home-page hero graphic: an animated "AI-native network" diagram.
// Core (TRAIN) -> inner ring of research areas -> outer ring of applications.
// Packets flow along the links; on Semantic Communication links a bulky
// "raw bits" block shrinks into a small "meaning" token as it travels.
// Plain SVG + JS, no extra libraries. Icons come from lucide's icon data.
(function () {
    const host = document.getElementById('hero-graphic');
    if (!host) return;

    const NS = 'http://www.w3.org/2000/svg';
    const W = 820, H = 720, CX = 410, CY = 360;
    const R_IN = 132, R_OUT = 262;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const research = [
        { id: 'semantic', label: ['Semantic', 'Communication'], icon: 'MessageSquareText', angle: -45,
          desc: 'Semantic communication: send meaning and task-relevant information, not just raw bits.' },
        { id: 'foundation', label: ['Foundation', 'Models'], icon: 'Brain', angle: 45,
          desc: 'Foundation models for networks: large-scale AI that reasons about, controls and adapts the network.' },
        { id: 'isac', label: ['Sensing &', 'Communication'], icon: 'Radar', angle: 135,
          desc: 'Integrated sensing and communication: one wireless system that senses, communicates, computes and controls.' },
        { id: 'math', label: ['Math of', 'Trustworthy AI'], icon: 'Sigma', angle: 225,
          desc: 'Mathematical foundations of AI: causal reasoning, Bayesian inference and game theory for AI you can trust.' },
    ];

    const apps = [
        { label: 'XR & holograms', icon: 'Glasses', angle: -67.5, link: 'semantic' },
        { label: 'Edge & cloud', icon: 'Cloud', angle: -22.5, link: 'semantic' },
        { label: 'AI-RAN', icon: 'RadioTower', angle: 22.5, link: 'foundation' },
        { label: 'Robotics', icon: 'Bot', angle: 67.5, link: 'foundation' },
        { label: 'Vehicles', icon: 'Car', angle: 112.5, link: 'isac' },
        { label: 'UAV swarms', icon: 'Drone', angle: 157.5, link: 'isac' },
        { label: 'IoT sensors', icon: 'Cpu', angle: 202.5, link: 'math' },
        { label: 'Digital twins', icon: 'Boxes', angle: 247.5, link: 'math' },
    ];
    // Extra cross-links (dashed) so each area also reaches the next sector round
    const extra = [[1, 'foundation'], [3, 'isac'], [5, 'math'], [7, 'semantic']];

    const el = (tag, attrs, parent) => {
        const n = document.createElementNS(NS, tag);
        for (const k in attrs) n.setAttribute(k, attrs[k]);
        if (parent) parent.appendChild(n);
        return n;
    };
    const pos = (r, deg) => {
        const a = deg * Math.PI / 180;
        return { x: CX + r * Math.cos(a), y: CY + r * Math.sin(a) };
    };
    const icon = (name, x, y, size, parent) => {
        const data = window.lucide && window.lucide.icons && window.lucide.icons[name];
        const s = size / 24;
        const g = el('g', { transform: `translate(${x - size / 2} ${y - size / 2}) scale(${s})`,
            fill: 'none', stroke: 'currentColor', 'stroke-width': 2 / s * 0.9,
            'stroke-linecap': 'round', 'stroke-linejoin': 'round', class: 'hg-icon' }, parent);
        if (Array.isArray(data)) data.forEach(([tag, a]) => el(tag, a, g));
        else el('circle', { cx: 12, cy: 12, r: 4 }, g);
        return g;
    };

    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'hg-svg', role: 'img',
        'aria-labelledby': 'hg-title hg-desc' });
    el('title', { id: 'hg-title' }, svg).textContent = 'TRAIN Lab research map';
    el('desc', { id: 'hg-desc' }, svg).textContent =
        'An AI-native network at the centre connects four research areas (semantic communication, foundation models, ' +
        'integrated sensing and communication, and the mathematics of trustworthy AI) to applications: AI-RAN, XR and holograms, ' +
        'edge and cloud, robotics, vehicles, UAV swarms, IoT sensors and digital twins.';

    const defs = el('defs', {}, svg);
    const glow = el('radialGradient', { id: 'hg-glow' }, defs);
    el('stop', { offset: '0%', 'stop-color': '#06b6d4', 'stop-opacity': 0.28 }, glow);
    el('stop', { offset: '60%', 'stop-color': '#06b6d4', 'stop-opacity': 0.07 }, glow);
    el('stop', { offset: '100%', 'stop-color': '#06b6d4', 'stop-opacity': 0 }, glow);
    const clip = el('clipPath', { id: 'hg-core-clip' }, defs);
    el('circle', { cx: CX, cy: CY, r: 48 }, clip);

    // Background: glow, rings, outer polygon
    el('circle', { cx: CX, cy: CY, r: R_OUT + 20, fill: 'url(#hg-glow)' }, svg);
    el('circle', { cx: CX, cy: CY, r: R_IN, class: 'hg-ring' }, svg);
    el('circle', { cx: CX, cy: CY, r: (R_IN + R_OUT) / 2, class: 'hg-ring hg-ring-dots' }, svg);
    el('circle', { cx: CX, cy: CY, r: R_OUT, class: 'hg-ring hg-ring-faint' }, svg);
    const wave = el('circle', { cx: CX, cy: CY, r: 70, class: 'hg-wave' }, svg);
    const wave2 = el('circle', { cx: CX, cy: CY, r: 70, class: 'hg-wave hg-wave-2' }, svg);
    if (reduceMotion) { wave.remove(); wave2.remove(); }

    const linkLayer = el('g', {}, svg);
    const packetLayer = el('g', {}, svg);
    const nodeLayer = el('g', {}, svg);

    const links = []; // {a:{x,y}, b:{x,y}, path, semantic, keys:[...]}
    const addLink = (a, b, cls, semantic, keys) => {
        const p = el('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, class: 'hg-link ' + cls }, linkLayer);
        const l = { a, b, el: p, semantic, keys };
        links.push(l);
        return l;
    };

    const core = { x: CX, y: CY };
    const rPos = {};
    research.forEach(r => { rPos[r.id] = pos(R_IN, r.angle); });
    research.forEach(r => addLink(core, rPos[r.id], 'hg-link-core', r.id === 'semantic', ['core', r.id]));

    const aPos = apps.map(a => pos(R_OUT, a.angle));
    apps.forEach((a, i) => addLink(rPos[a.link], aPos[i], 'hg-link-app', a.link === 'semantic', [a.link, 'app' + i]));
    extra.forEach(([i, id]) => addLink(rPos[id], aPos[i], 'hg-link-app hg-link-extra', id === 'semantic', [id, 'app' + i]));
    // Outer ring of applications (neighbour to neighbour)
    aPos.forEach((p, i) => {
        const q = aPos[(i + 1) % aPos.length];
        addLink(p, q, 'hg-link-mesh', false, ['app' + i, 'app' + ((i + 1) % aPos.length)]);
    });

    // Caption below the graphic (also the hover description)
    const caption = document.createElement('p');
    caption.className = 'hg-caption';
    caption.setAttribute('aria-live', 'polite');
    const touch = window.matchMedia('(hover: none)').matches;
    const defaultCaption = touch ? 'Tap a research area to learn more.'
        : 'Hover over a node to explore. Click a research area to learn more.';
    caption.textContent = defaultCaption;

    const highlight = (key, text) => {
        svg.classList.toggle('hg-focus', !!key);
        links.forEach(l => l.el.classList.toggle('hg-on', !!key && l.keys.includes(key)));
        nodes.forEach(n => n.g.classList.toggle('hg-on', !!key && (n.key === key ||
            links.some(l => l.keys.includes(key) && l.keys.includes(n.key)))));
        caption.textContent = text || defaultCaption;
    };

    const nodes = [];
    const label = (lines, x, y, cls, parent) => {
        const t = el('text', { x, y, class: 'hg-label ' + cls, 'text-anchor': 'middle' }, parent);
        lines.forEach((ln, i) => el('tspan', { x, dy: i === 0 ? 0 : '1.15em' }, t).textContent = ln);
        return t;
    };

    // Applications (outer ring)
    apps.forEach((a, i) => {
        const p = aPos[i];
        const g = el('g', { class: 'hg-node hg-app', tabindex: 0,
            'aria-label': a.label }, nodeLayer);
        el('circle', { cx: p.x, cy: p.y, r: 27, class: 'hg-disc' }, g);
        icon(a.icon, p.x, p.y, 24, g);
        // Side nodes: label beside the node; top/bottom nodes: above/below it
        const c = Math.cos(a.angle * Math.PI / 180), sn = Math.sin(a.angle * Math.PI / 180);
        const t = Math.abs(c) > 0.6
            ? label([a.label], p.x + (c > 0 ? 38 : -38), p.y + 5, 'hg-label-app', g)
            : label([a.label], p.x, sn > 0 ? p.y + 50 : p.y - 40, 'hg-label-app', g);
        if (Math.abs(c) > 0.6) { t.setAttribute('text-anchor', c > 0 ? 'start' : 'end');
            t.querySelector('tspan').setAttribute('x', p.x + (c > 0 ? 38 : -38)); }
        const text = `${a.label}: an application of ${research.find(r => r.id === a.link).label.join(' ').replace('& ', 'and ')}.`;
        g.addEventListener('mouseenter', () => highlight('app' + i, text));
        g.addEventListener('focus', () => highlight('app' + i, text));
        g.addEventListener('mouseleave', () => highlight(null));
        g.addEventListener('blur', () => highlight(null));
        nodes.push({ g, key: 'app' + i });
    });

    // Research areas (inner ring) are links to the Research page
    research.forEach(r => {
        const p = rPos[r.id];
        const a = el('a', { href: 'research.html#' + r.id, class: 'hg-node hg-research',
            'aria-label': r.label.join(' ') + ' (research area)' }, nodeLayer);
        el('circle', { cx: p.x, cy: p.y, r: 38, class: 'hg-halo' }, a);
        el('circle', { cx: p.x, cy: p.y, r: 31, class: 'hg-disc' }, a);
        icon(r.icon, p.x, p.y, 26, a);
        const lp = pos(R_IN + 64, r.angle);
        label(r.label, lp.x, lp.y - 4, 'hg-label-research', a);
        a.addEventListener('mouseenter', () => highlight(r.id, r.desc));
        a.addEventListener('focus', () => highlight(r.id, r.desc));
        a.addEventListener('mouseleave', () => highlight(null));
        a.addEventListener('blur', () => highlight(null));
        nodes.push({ g: a, key: r.id });
    });

    // Core: TRAIN mark on a white disc
    const coreG = el('g', { class: 'hg-node hg-core' }, nodeLayer);
    el('circle', { cx: CX, cy: CY, r: 60, class: 'hg-core-ring' }, coreG);
    el('circle', { cx: CX, cy: CY, r: 50, class: 'hg-core-disc' }, coreG);
    el('image', { href: 'assets/logo_mark.png', x: CX - 38, y: CY - 38, width: 76, height: 76,
        'clip-path': 'url(#hg-core-clip)', preserveAspectRatio: 'xMidYMid meet' }, coreG);
    const coreText = 'TRAIN Lab: an AI-native network core linking our four research areas to real-world systems.';
    coreG.addEventListener('mouseenter', () => highlight('core', coreText));
    coreG.addEventListener('mouseleave', () => highlight(null));
    nodes.push({ g: coreG, key: 'core' });

    host.appendChild(svg);
    host.appendChild(caption);

    if (reduceMotion) return;

    // Packets: travel along a random link, alternating direction
    const packets = [];
    const spawn = () => {
        const l = links[Math.floor(Math.random() * links.length)];
        if (l.el.classList.contains('hg-link-mesh') && Math.random() < 0.6) return;
        const fwd = Math.random() < 0.5;
        const shape = l.semantic
            ? el('rect', { class: 'hg-packet hg-packet-sem', rx: 2 }, packetLayer)
            : el('circle', { class: 'hg-packet', r: 3.6 }, packetLayer);
        packets.push({ l, fwd, t: 0, speed: 0.0045 + Math.random() * 0.004, shape });
    };

    let raf = null, last = 0, acc = 0;
    const frame = (now) => {
        const dt = Math.min(50, now - (last || now));
        last = now;
        acc += dt;
        if (acc > 170 && packets.length < 22) { acc = 0; spawn(); }
        for (let i = packets.length - 1; i >= 0; i--) {
            const p = packets[i];
            p.t += p.speed * dt / 16;
            if (p.t >= 1) { p.shape.remove(); packets.splice(i, 1); continue; }
            const s = p.fwd ? p.l.a : p.l.b, e = p.fwd ? p.l.b : p.l.a;
            const x = s.x + (e.x - s.x) * p.t, y = s.y + (e.y - s.y) * p.t;
            const fade = Math.min(1, p.t * 6, (1 - p.t) * 6);
            p.shape.setAttribute('opacity', fade);
            if (p.l.semantic) {
                // raw bits (big block) -> semantic token (small dot)
                const size = 15 - 10 * p.t;
                p.shape.setAttribute('x', x - size / 2);
                p.shape.setAttribute('y', y - size / 2);
                p.shape.setAttribute('width', size);
                p.shape.setAttribute('height', size);
                p.shape.setAttribute('rx', 2 + 3 * p.t);
            } else {
                p.shape.setAttribute('cx', x);
                p.shape.setAttribute('cy', y);
            }
        }
        raf = requestAnimationFrame(frame);
    };
    const start = () => { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } };
    const stop = () => { if (raf) { cancelAnimationFrame(raf); raf = null; } };
    if ('IntersectionObserver' in window) {
        new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? start() : stop())).observe(host);
    } else start();
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
})();
