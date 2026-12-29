import { useEffect, useRef, useState } from "react";

const C = [
    [255, 77, 136],   // #ff4d88
    [255, 232, 200],  // #ffe8c8
    [194, 46, 104],   // #c22e68
];
const GOLD = [255, 199, 119]; // #ffc777
const SNOW = [255, 243, 224]; // #fff3e0

function turn(x, y, z, a, e = 0) {
    const ce = Math.cos(e);
    const se = Math.sin(e);
    const x1 = x * ce + z * se;
    const z1 = z * ce - x * se;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    return [x1 * ca - y * sa, x1 * sa + y * ca, z1];
}

function linspace(start, end, count) {
    const arr = new Float32Array(count);
    if (count === 1) {
        arr[0] = start;
        return arr;
    }
    const step = (end - start) / (count - 1);
    for (let i = 0; i < count; i++) arr[i] = start + i * step;
    return arr;
}

function clip(v, min, max) {
    return v < min ? min : v > max ? max : v;
}

function buildBouquetPoints() {
    const stages = [];

    const addSurface = (stagePts, nx, ny, fn, rgb) => {
        for (let i = 0; i < nx; i++) {
            const isEdgeI = i === nx - 1 || i === 0;
            for (let j = 0; j < ny; j++) {
                const isEdge = isEdgeI || j === 0 || j === ny - 1;
                const lit = isEdge ? 1.0 : 0.7;
                const [x, y, z] = fn(i, j);
                const r = Math.min(255, Math.round(rgb[0] * lit + (lit === 1 ? 64 : 0)));
                const g = Math.min(255, Math.round(rgb[1] * lit + (lit === 1 ? 64 : 0)));
                const b = Math.min(255, Math.round(rgb[2] * lit + (lit === 1 ? 64 : 0)));
                stagePts.push({ x, y, z, color: `rgb(${r},${g},${b})` });
            }
        }
    };

    // 1. Wrapping paper (bottom to top)
    {
        const pts = [];
        const nh = 46;
        const nc = 54;
        const hs = linspace(-1, 1, nh);
        const cs = linspace(0, 2 * Math.PI, nc);
        addSurface(
            pts,
            nh,
            nc,
            (i, j) => {
                const h = hs[i];
                const c = cs[j];
                let r = 0.09 + 1.12 * clip(h, 0, 1) + 0.36 * clip(-h, 0, 1);
                const lip = 1.22 - 0.5 * Math.exp(-4 * (1 + Math.sin(c)));
                const z = h > 0 ? h * lip : 1.15 * h;
                r = r * (1 + 0.05 * Math.abs(h) * Math.cos(16 * c));
                return [r * Math.cos(c), r * Math.sin(c), z];
            },
            C[2]
        );
        stages.push({ label: "Step 1/6: Wrapping Paper", pts, frames: 18 });
    }

    // 2. Silk bow & ribbons
    {
        const pts = [];
        const nt = 60;
        const nw = 7;
        const ts = linspace(0, 2 * Math.PI, nt);
        const ws = linspace(-1, 1, nw);
        addSurface(
            pts,
            nt,
            nw,
            (i, j) => {
                const t = ts[i];
                const w = ws[j];
                return [
                    0.68 * Math.sin(t),
                    0.1 * w - 0.24 - 0.1 * Math.sin(t) ** 2,
                    0.27 * Math.sin(2 * t) + 0.09 * w + 0.03,
                ];
            },
            SNOW
        );
        for (const side of [-1, 1]) {
            addSurface(
                pts,
                nt,
                nw,
                (i, j) => {
                    const u = ts[i] / (2 * Math.PI);
                    const w = ws[j];
                    return [
                        side * (0.5 * u + 0.1 * Math.sin(5 * u)) + 0.08 * w,
                        -0.27 - 0.12 * Math.sin(4 * u) + 0.03 * w,
                        -1.05 * u,
                    ];
                },
                SNOW
            );
        }
        stages.push({ label: "Step 2/6: Silk Bow", pts, frames: 14 });
    }

    // 3. Golden leaves
    {
        const pts = [];
        const ns = 10;
        const nq = 9;
        const ss = linspace(0, 1, ns);
        const qs = linspace(-1, 1, nq);
        for (let k = 0; k < 16; k++) {
            addSurface(
                pts,
                ns,
                nq,
                (i, j) => {
                    const s = ss[i];
                    const q = qs[j];
                    const w = 0.13 * Math.sin(Math.PI * s ** 0.8);
                    const p = turn(0.5 * s, q * w, 1.75 + 0.35 * s - 0.1 * Math.abs(q), k);
                    return turn(p[0], p[1], p[2], 2.4 * k, 0.55 + 0.02 * k);
                },
                GOLD
            );
        }
        stages.push({ label: "Step 3/6: Golden Leaves", pts, frames: 16 });
    }

    // 4. Roses (10 roses, 24 petals each)
    {
        const pts = [];
        const ns = 6;
        const nq = 6;
        const ss = linspace(0, 1, ns);
        const qs = linspace(-1, 1, nq);
        for (let k = 0; k < 10; k++) {
            const a = 2.4 * k - 1.2;
            const e = 0.74 * Math.sqrt(k / 10);
            const size = 1.12 - 0.035 * k;
            const col = C[k % 2];
            for (let j = 0; j < 24; j++) {
                const f = j / 24;
                addSurface(
                    pts,
                    ns,
                    nq,
                    (si, qi) => {
                        const s = ss[si];
                        const q = qs[qi];
                        let R = (0.04 + 0.36 * f) * (0.4 + 0.6 * s ** 0.6);
                        R = R + 0.17 * f * s ** 5 + 0.02 * f * s ** 4 * Math.cos(9 * q + j);
                        let z = (0.56 - 0.2 * f) * s * (1 - 0.24 * Math.abs(q) ** 1.6);
                        z = z - 0.14 * f - 0.1 * f * s ** 7;
                        const t = 2.4 * j + q * (1.05 - 0.25 * f);
                        return turn(size * R * Math.cos(t), size * R * Math.sin(t), 1.85 + size * z, a, e);
                    },
                    col
                );
            }
        }
        stages.push({ label: "Step 4/6: Blooming Roses", pts, frames: 42 });
    }

    // 5. Tiny blossoms
    {
        const pts = [];
        const nm = 4;
        const nc = 5;
        const ms = linspace(0, 1, nm);
        const cs = linspace(0, 2 * Math.PI, nc);
        for (let k = 0; k < 220; k++) {
            const g = Math.floor(k / 10);
            const px = 0.13 * Math.sin(4 * k);
            const py = 0.13 * Math.cos(7 * k);
            const pz = 2.3 + 0.13 * Math.sin(9 * k);
            addSurface(
                pts,
                nm,
                nc,
                (mi, ci) => {
                    const m = ms[mi];
                    const c = cs[ci];
                    const r = 0.016 * Math.sin(Math.PI * m);
                    return turn(
                        px + r * Math.cos(c),
                        py + r * Math.sin(c),
                        pz + 0.035 * m,
                        2.4 * g + 0.7,
                        0.92 * Math.sqrt(g / 26)
                    );
                },
                SNOW
            );
        }
        stages.push({ label: "Step 5/6: Tiny Blossoms", pts, frames: 18 });
    }

    // 6. Fairy lights (bottom to top spiral)
    {
        const pts = [];
        const nt = 260;
        const ts = linspace(0, 1, nt);
        for (let i = 0; i < nt; i++) {
            const t = ts[i];
            const a = 5.2 * Math.PI * t;
            const R = 1.18 + 0.42 * Math.sin(5 * t + 0.4);
            pts.push({
                x: R * Math.cos(a),
                y: R * Math.sin(a),
                z: -1.15 + 3.75 * t,
                color: "rgb(255, 232, 160)",
                isLight: true,
            });
        }
        stages.push({ label: "Step 6/6: Fairy Lights", pts, frames: 22 });
    }

    // Build flat point list and frame timeline
    const allPts = [];
    const timeline = [];
    let total = 0;

    for (const st of stages) {
        const start = total;
        for (const p of st.pts) allPts.push(p);
        total += st.pts.length;
        for (let f = 1; f <= st.frames; f++) {
            const count = start + Math.max(1, Math.floor(st.pts.length * (f / st.frames)));
            timeline.push({ count, label: st.label });
        }
    }

    return { allPts, timeline, total };
}

export default function BouquetOfLights3D({ side = "left" }) {
    const canvasRef = useRef(null);
    const [statusLabel, setStatusLabel] = useState("Step 1/6: Wrapping Paper");

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        const width = 340;
        const height = 430;
        canvas.width = width;
        canvas.height = height;

        const { allPts, timeline, total } = buildBouquetPoints();
        const buildFrames = timeline.length;
        const spinFrames = 60;
        const totalFrames = buildFrames + spinFrames;

        let frame = 0;
        let lastTick = performance.now();
        let rafId = 0;
        const frameInterval = 38; // ~26fps smooth step-by-step generation

        const drawFrame = (f) => {
            let n = total;
            let label = "Bouquet of Lights";
            let azimDeg = -65;

            if (f < buildFrames) {
                n = timeline[f].count;
                label = timeline[f].label;
                azimDeg = -90 + 25 * (f / buildFrames);
            } else {
                const spinRatio = (f - buildFrames) / spinFrames;
                azimDeg = -65 + 360 * spinRatio;
            }

            setStatusLabel(label);

            const azim = (azimDeg * Math.PI) / 180;
            const elev = (22 * Math.PI) / 180;
            const ca = Math.cos(azim);
            const sa = Math.sin(azim);
            const ce = Math.cos(elev);
            const se = Math.sin(elev);

            ctx.clearRect(0, 0, width, height);

            const cx = width * 0.5;
            const cy = height * 0.58;
            const scale = 82;

            // Project visible points and depth-sort for clean 3D look
            const projected = new Array(n);
            for (let i = 0; i < n; i++) {
                const p = allPts[i];
                // Rotate around Z (azimuth)
                const rx = p.x * ca - p.y * sa;
                const ry = p.x * sa + p.y * ca;
                // Tilt by elevation
                const y2 = ry * ce - p.z * se;
                const z2 = ry * se + p.z * ce;
                const persp = 5.2 / (5.2 - y2 * 0.28);

                projected[i] = {
                    sx: cx + rx * scale * persp,
                    sy: cy - z2 * scale * persp,
                    depth: y2,
                    color: p.color,
                    isLight: p.isLight,
                };
            }

            projected.sort((a, b) => a.depth - b.depth);

            for (let i = 0; i < n; i++) {
                const pt = projected[i];
                ctx.fillStyle = pt.color;
                if (pt.isLight) {
                    ctx.globalAlpha = 0.22;
                    ctx.beginPath();
                    ctx.arc(pt.sx, pt.sy, 4.2, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.globalAlpha = 1;
                    ctx.fillRect(pt.sx - 1.2, pt.sy - 1.2, 2.4, 2.4);
                } else {
                    ctx.globalAlpha = 0.92;
                    ctx.fillRect(pt.sx - 0.85, pt.sy - 0.85, 1.7, 1.7);
                }
            }
            ctx.globalAlpha = 1;
        };

        const loop = (now) => {
            if (now - lastTick >= frameInterval) {
                lastTick = now;
                drawFrame(frame);
                frame++;
            }
            if (frame < totalFrames) {
                rafId = requestAnimationFrame(loop);
            } else {
                drawFrame(totalFrames - 1);
            }
        };

        drawFrame(0);
        rafId = requestAnimationFrame(loop);

        return () => cancelAnimationFrame(rafId);
    }, [side]);

    return (
        <div className={`bouquet-3d-wrap ${side}`}>
            <canvas ref={canvasRef} className="bouquet-3d-canvas" />
            <span className="bouquet-3d-status">{statusLabel}</span>
        </div>
    );
}
