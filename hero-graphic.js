// Home-page hero graphic: an animated "AI-native network" diagram.
// Core (TRAIN) -> inner ring of research areas -> outer ring of applications.
// Packets flow along the links; on Semantic Communication links a bulky
// "raw bits" block shrinks into a small "meaning" token as it travels.
// Plain SVG + JS, no extra libraries. Icons come from lucide's icon data.
//
// Layout rule: no text ever sits on a line, ring, circle or box. Research
// labels live inside their own pill; application labels sit outside the
// outer ring, in clear space. On narrow screens a compact layout is used
// (text-only pills, application names shown in the caption on tap).
(function () {
    const host = document.getElementById('hero-graphic');
    if (!host) return;

    const NS = 'http://www.w3.org/2000/svg';
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const touch = window.matchMedia('(hover: none)').matches;

    const research = [
        { id: 'semantic', label: ['Semantic', 'Communication'], icon: 'MessageSquareText', angle: -45,
          desc: 'Semantic communication: send meaning and task-relevant information, not just raw bits.' },
        { id: 'foundation', label: ['Networked', 'World Models'], icon: 'Brain', angle: 45,
          desc: 'Networked world models: foundation-scale AI that learns how networks and the physical world behave, so systems can predict, plan and act.' },
        { id: 'isac', label: ['Sensing,', 'Communication', '& Reasoning'], icon: 'Radar', angle: 135,
          desc: 'Sensing, communication and reasoning: wireless systems that perceive their environment, share what matters and reason about it to act.' },
        { id: 'math', label: ['Trustworthy', 'AI Theory'], icon: 'Sigma', angle: 225,
          desc: 'Mathematical foundations of AI: causal reasoning, Bayesian inference and game theory for AI you can trust.' },
    ];
    const areaName = { semantic: 'semantic communication', foundation: 'networked world models',
        isac: 'sensing, communication and reasoning', math: 'trustworthy AI theory' };

    const apps = [
        { label: 'XR & Holograms', icon: 'Glasses', angle: -75, link: 'semantic' },
        { label: 'Edge & Cloud', icon: 'Cloud', angle: -15, link: 'semantic' },
        { label: 'AI-RAN', icon: 'RadioTower', angle: 15, link: 'foundation' },
        { label: 'Physical AI', icon: 'Bot', angle: 75, link: 'foundation',
          desc: 'Physical AI: robots and machines that sense, reason and act in the real world, coordinated over the network.' },
        { label: 'Connected Autonomy', lines: ['Connected', 'Autonomy'], icon: 'Car', angle: 105, link: 'isac',
          desc: 'Connected autonomy: self-driving vehicles that share what they sense over V2X links and reason together to drive safely.' },
        { label: 'UAV Swarms', icon: 'Drone', angle: 165, link: 'isac' },
        { label: 'Agentic Science', icon: 'FlaskConical', angle: 195, link: 'math',
          desc: 'Agentic scientific discovery: AI agents that form hypotheses, run experiments and reason causally about the results.' },
        { label: 'Digital Twins', icon: 'Boxes', angle: 255, link: 'math' },
    ];
    // Extra (dashed) links so each area also reaches the next sector round
    const extra = [[1, 'foundation'], [3, 'isac'], [5, 'math'], [7, 'semantic']];

    const LAYOUTS = {
        full: { W: 1120, H: 850, CX: 560, CY: 425, R_IN: 200, R_OUT: 340,
                chipW: 252, chipH: 72, chipFont: 21, withIcon: true, appR: 32, appLabels: true },
        compact: { W: 720, H: 720, CX: 360, CY: 360, R_IN: 175, R_OUT: 315,
                   chipW: 212, chipH: 72, chipFont: 23, withIcon: false, appR: 34, appLabels: false },
    };

    const el = (tag, attrs, parent) => {
        const n = document.createElementNS(NS, tag);
        for (const k in attrs) n.setAttribute(k, attrs[k]);
        if (parent) parent.appendChild(n);
        return n;
    };
    const icon = (name, x, y, size, parent) => {
        const data = window.lucide && window.lucide.icons && window.lucide.icons[name];
        const s = size / 24;
        const g = el('g', { transform: `translate(${x - size / 2} ${y - size / 2}) scale(${s})`,
            fill: 'none', stroke: 'currentColor', 'stroke-width': 1.9,
            'stroke-linecap': 'round', 'stroke-linejoin': 'round', class: 'hg-icon' }, parent);
        if (Array.isArray(data)) data.forEach(([tag, a]) => el(tag, a, g));
        else el('circle', { cx: 12, cy: 12, r: 4 }, g);
        return g;
    };

    const caption = document.createElement('p');
    caption.className = 'hg-caption';
    caption.setAttribute('aria-live', 'polite');
    const defaultCaption = touch ? 'Tap an icon to see what it is. Tap a research area to learn more.'
        : 'Hover over a node to explore. Click a research area to learn more.';

    let state = null; // { svg, links, packetLayer, mode }
    const packets = [];

    function build(mode) {
        const L = LAYOUTS[mode];
        const { W, H, CX, CY, R_IN, R_OUT } = L;
        const pos = (r, deg) => {
            const a = deg * Math.PI / 180;
            return { x: CX + r * Math.cos(a), y: CY + r * Math.sin(a) };
        };

        const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'hg-svg hg-' + mode, role: 'img',
            'aria-labelledby': 'hg-title hg-desc' });
        el('title', { id: 'hg-title' }, svg).textContent = 'TRAIN Lab research map';
        el('desc', { id: 'hg-desc' }, svg).textContent =
            'An AI-native network at the centre connects four research areas (semantic communication, networked world models, ' +
            'sensing, communication and reasoning, and trustworthy AI theory) to applications: XR and holograms, ' +
            'edge and cloud, AI-RAN, physical AI, connected autonomy, UAV swarms, agentic science and digital twins.';

        const defs = el('defs', {}, svg);
        const glow = el('radialGradient', { id: 'hg-glow' }, defs);
        el('stop', { offset: '0%', 'stop-color': '#06b6d4', 'stop-opacity': 0.22 }, glow);
        el('stop', { offset: '65%', 'stop-color': '#06b6d4', 'stop-opacity': 0.06 }, glow);
        el('stop', { offset: '100%', 'stop-color': '#06b6d4', 'stop-opacity': 0 }, glow);
        const clip = el('clipPath', { id: 'hg-core-clip' }, defs);
        el('circle', { cx: CX, cy: CY, r: 50 }, clip);

        el('circle', { cx: CX, cy: CY, r: R_OUT, fill: 'url(#hg-glow)' }, svg);
        el('circle', { cx: CX, cy: CY, r: R_IN, class: 'hg-ring' }, svg);
        el('circle', { cx: CX, cy: CY, r: R_OUT, class: 'hg-ring hg-ring-faint' }, svg);
        if (!reduceMotion) {
            el('circle', { cx: CX, cy: CY, r: 72, class: 'hg-wave' }, svg);
            el('circle', { cx: CX, cy: CY, r: 72, class: 'hg-wave hg-wave-2' }, svg);
        }

        const linkLayer = el('g', {}, svg);
        const packetLayer = el('g', {}, svg);
        const nodeLayer = el('g', {}, svg);

        const links = [];
        const addLink = (a, b, cls, semantic, keys) => {
            const line = el('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, class: 'hg-link ' + cls }, linkLayer);
            links.push({ a, b, el: line, semantic, keys, mesh: cls.includes('mesh') });
        };

        const core = { x: CX, y: CY };
        const rPos = {};
        research.forEach(r => { rPos[r.id] = pos(R_IN, r.angle); });
        research.forEach(r => addLink(core, rPos[r.id], 'hg-link-core', r.id === 'semantic', ['core', r.id]));
        const aPos = apps.map(a => pos(R_OUT, a.angle));
        apps.forEach((a, i) => addLink(rPos[a.link], aPos[i], 'hg-link-app', a.link === 'semantic', [a.link, 'app' + i]));
        extra.forEach(([i, id]) => addLink(rPos[id], aPos[i], 'hg-link-app hg-link-extra', id === 'semantic', [id, 'app' + i]));
        aPos.forEach((p, i) => {
            const j = (i + 1) % aPos.length;
            addLink(p, aPos[j], 'hg-link-mesh', false, ['app' + i, 'app' + j]);
        });

        const nodes = [];
        const highlight = (key, text) => {
            svg.classList.toggle('hg-focus', !!key);
            links.forEach(l => l.el.classList.toggle('hg-on', !!key && l.keys.includes(key)));
            nodes.forEach(n => n.g.classList.toggle('hg-on', !!key && (n.key === key ||
                links.some(l => l.keys.includes(key) && l.keys.includes(n.key)))));
            caption.textContent = text || defaultCaption;
        };
        const bindHover = (g, key, text) => {
            g.addEventListener('mouseenter', () => highlight(key, text));
            g.addEventListener('focus', () => highlight(key, text));
            g.addEventListener('mouseleave', () => highlight(null));
            g.addEventListener('blur', () => highlight(null));
            nodes.push({ g, key });
        };

        // Applications (outer ring); labels sit outside the ring in clear space
        apps.forEach((a, i) => {
            const p = aPos[i];
            const text = a.desc || `${a.label}: an application area for our work on ${areaName[a.link]}.`;
            const g = el('g', { class: 'hg-node hg-app', tabindex: 0, role: 'button', 'aria-label': a.label }, nodeLayer);
            el('circle', { cx: p.x, cy: p.y, r: L.appR, class: 'hg-disc' }, g);
            icon(a.icon, p.x, p.y, L.appR * 0.9, g);
            if (L.appLabels) {
                const c = Math.cos(a.angle * Math.PI / 180), s = Math.sin(a.angle * Math.PI / 180);
                const side = Math.abs(c) > 0.6;
                const gap = L.appR + 14;
                const t = el('text', {
                    x: side ? p.x + Math.sign(c) * gap : p.x,
                    y: side ? p.y + 6 : (s > 0 ? p.y + gap + 16 : p.y - gap),
                    'text-anchor': side ? (c > 0 ? 'start' : 'end') : 'middle',
                    class: 'hg-label hg-label-app' }, g);
                // Multi-line labels stack away from the node (down below it, up above it)
                const lines = a.lines || [a.label];
                const lh = 24, up = !side && s < 0;
                lines.forEach((ln, k) => {
                    el('tspan', { x: t.getAttribute('x'),
                        dy: k === 0 ? (up ? -(lines.length - 1) * lh : side ? -(lines.length - 1) * lh / 2 : 0) : lh }, t).textContent = ln;
                });
            }
            bindHover(g, 'app' + i, text);
        });

        // Research areas: pills with the label inside; each links to the Research page
        research.forEach(r => {
            const p = rPos[r.id];
            const a = el('a', { href: 'research.html#' + r.id, class: 'hg-node hg-research',
                'aria-label': r.label.join(' ') + ' (research area)' }, nodeLayer);
            const lh = L.chipFont * 1.18;
            const chipH = L.chipH + Math.max(0, r.label.length - 2) * lh; // grows for 3-line labels
            const x0 = p.x - L.chipW / 2, y0 = p.y - chipH / 2;
            el('rect', { x: x0, y: y0, width: L.chipW, height: chipH, rx: L.chipH / 2, class: 'hg-chip' }, a);
            let tx = p.x, anchor = 'middle';
            if (L.withIcon) {
                const bx = x0 + L.chipH / 2;
                el('circle', { cx: bx, cy: p.y, r: L.chipH / 2 - 9, class: 'hg-badge' }, a);
                icon(r.icon, bx, p.y, 26, a);
                tx = bx + L.chipH / 2 - 9 + 12; anchor = 'start';
            }
            const t = el('text', { x: tx, y: p.y - (r.label.length - 1) * lh / 2 + L.chipFont * 0.36, 'text-anchor': anchor,
                class: 'hg-label hg-label-research', style: `font-size:${L.chipFont}px` }, a);
            r.label.forEach((ln, i) => {
                el('tspan', { x: tx, dy: i === 0 ? 0 : lh }, t).textContent = ln;
            });
            bindHover(a, r.id, r.desc);
        });

        // Core: TRAIN mark on a white disc
        const coreG = el('g', { class: 'hg-node hg-core' }, nodeLayer);
        el('circle', { cx: CX, cy: CY, r: 64, class: 'hg-core-ring' }, coreG);
        el('circle', { cx: CX, cy: CY, r: 54, class: 'hg-core-disc' }, coreG);
        el('image', { href: 'assets/logo_mark.png', x: CX - 40, y: CY - 40, width: 80, height: 80,
            'clip-path': 'url(#hg-core-clip)', preserveAspectRatio: 'xMidYMid meet' }, coreG);
        bindHover(coreG, 'core', 'TRAIN Lab: an AI-native network core linking our four research areas to real-world systems.');

        caption.textContent = defaultCaption;
        host.replaceChildren(svg, caption);
        return { svg, links, packetLayer, mode };
    }

    const modeFor = () => (host.clientWidth && host.clientWidth < 520 ? 'compact' : 'full');
    state = build(modeFor());
    if ('ResizeObserver' in window) {
        new ResizeObserver(() => {
            const m = modeFor();
            if (m !== state.mode) { packets.length = 0; state = build(m); }
        }).observe(host);
    }

    if (reduceMotion) return;

    // Packets travel along a random link in either direction
    const spawn = () => {
        const links = state.links;
        const l = links[Math.floor(Math.random() * links.length)];
        if (l.mesh && Math.random() < 0.6) return;
        const shape = l.semantic
            ? el('rect', { class: 'hg-packet hg-packet-sem' }, state.packetLayer)
            : el('circle', { class: 'hg-packet', r: 4 }, state.packetLayer);
        packets.push({ l, fwd: Math.random() < 0.5, t: 0, speed: 0.0045 + Math.random() * 0.004, shape });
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
            if (p.t >= 1 || !p.shape.isConnected) { p.shape.remove(); packets.splice(i, 1); continue; }
            const s = p.fwd ? p.l.a : p.l.b, e = p.fwd ? p.l.b : p.l.a;
            const x = s.x + (e.x - s.x) * p.t, y = s.y + (e.y - s.y) * p.t;
            p.shape.setAttribute('opacity', Math.min(1, p.t * 6, (1 - p.t) * 6));
            if (p.l.semantic) {
                const size = 15 - 10 * p.t; // raw bits (big block) -> meaning token (small dot)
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
