(function (global) {
    'use strict';

    function getPalette(vehicleId, colorId) {
        if (global.TypeStormData && typeof global.TypeStormData.getVehicleColors === 'function') {
            return global.TypeStormData.getVehicleColors(vehicleId, colorId);
        }
        return { body: '#1D4ED8', trim: '#00F0FF' };
    }

    function getVehicleSvg(vehicleId, size = 'card', colorId = 'default') {
        const w = size === 'mini' ? 28 : 170;
        const h = size === 'mini' ? 18 : 82;
        const { body, trim } = getPalette(vehicleId, colorId);

        switch (vehicleId) {
            case 'supercar':
                return `<svg viewBox="0 0 180 86" width="${w}" height="${h}" fill="none" aria-hidden="true">
                    <ellipse cx="90" cy="72" rx="68" ry="7" fill="rgba(0,240,255,0.25)" />
                    <path d="M18 55 L34 38 L72 24 L118 24 L148 39 L166 47 L164 59 L20 59 Z" fill="${body}" stroke="${trim}" stroke-width="2.2" />
                    <path d="M62 28 L109 28 L126 40 L52 40 Z" fill="#060B1E" stroke="${trim}" stroke-width="1.5" />
                    <path d="M14 42 L28 42 L24 50 L12 50 Z" fill="${trim}" />
                    <path d="M154 45 L166 48 L158 52 Z" fill="#FACC15" />
                    <rect x="20" y="48" width="12" height="4" rx="2" fill="#FF2A54" />
                    <circle cx="52" cy="60" r="12" fill="#0B132B" stroke="${trim}" stroke-width="3" />
                    <circle cx="52" cy="60" r="4.5" fill="#FACC15" />
                    <circle cx="132" cy="60" r="12" fill="#0B132B" stroke="${trim}" stroke-width="3" />
                    <circle cx="132" cy="60" r="4.5" fill="#FACC15" />
                </svg>`;
            case 'speedboat':
                return `<svg viewBox="0 0 180 86" width="${w}" height="${h}" fill="none" aria-hidden="true">
                    <path d="M10 66 Q32 58 54 66 T98 66 T142 66 T174 64" stroke="${trim}" stroke-width="3" stroke-linecap="round" opacity="0.8" />
                    <path d="M22 54 L140 54 L168 41 L122 36 L68 36 L34 44 Z" fill="${body}" stroke="${trim}" stroke-width="2.2" />
                    <path d="M68 36 L98 25 L124 36 Z" fill="#060B1E" stroke="${trim}" stroke-width="1.6" />
                    <path d="M40 46 L142 46" stroke="#FACC15" stroke-width="3" stroke-linecap="round" />
                    <path d="M12 52 L24 47 L22 57 Z" fill="#FF6B00" />
                </svg>`;
            case 'motorcycle':
                return `<svg viewBox="0 0 180 86" width="${w}" height="${h}" fill="none" aria-hidden="true">
                    <ellipse cx="90" cy="72" rx="64" ry="6" fill="rgba(255,107,0,0.25)" />
                    <circle cx="48" cy="57" r="15" fill="#0B132B" stroke="${trim}" stroke-width="3.5" />
                    <circle cx="48" cy="57" r="6" fill="${body}" />
                    <circle cx="132" cy="57" r="15" fill="#0B132B" stroke="${trim}" stroke-width="3.5" />
                    <circle cx="132" cy="57" r="6" fill="${body}" />
                    <path d="M46 56 L78 36 L114 33 L136 47 L110 56 L70 57 Z" fill="${body}" stroke="${trim}" stroke-width="2.2" />
                    <path d="M106 27 L128 34 L122 41 L104 35 Z" fill="${trim}" />
                    <circle cx="94" cy="24" r="7" fill="#F8FAFC" stroke="${trim}" stroke-width="2" />
                    <path d="M74 37 L92 28 L106 34" stroke="#FACC15" stroke-width="4" stroke-linecap="round" />
                </svg>`;
            case 'formula':
                return `<svg viewBox="0 0 180 86" width="${w}" height="${h}" fill="none" aria-hidden="true">
                    <ellipse cx="90" cy="72" rx="70" ry="6.5" fill="rgba(255,42,84,0.25)" />
                    <path d="M16 40 L26 40 L28 54 L16 54 Z" fill="${trim}" />
                    <path d="M24 52 L60 44 L86 35 L118 39 L164 49 L166 57 L24 57 Z" fill="${body}" stroke="${trim}" stroke-width="2" />
                    <path d="M76 38 Q92 26 108 38" stroke="#00F0FF" stroke-width="3" fill="none" />
                    <path d="M150 47 L170 49 L170 57 L150 57 Z" fill="${trim}" />
                    <circle cx="48" cy="58" r="13" fill="#0B132B" stroke="${trim}" stroke-width="3" />
                    <circle cx="48" cy="58" r="5" fill="${body}" />
                    <circle cx="136" cy="58" r="13" fill="#0B132B" stroke="${trim}" stroke-width="3" />
                    <circle cx="136" cy="58" r="5" fill="${body}" />
                </svg>`;
            case 'aircraft':
                return `<svg viewBox="0 0 180 86" width="${w}" height="${h}" fill="none" aria-hidden="true">
                    <path d="M18 46 L142 46 L166 41 L142 36 L44 36 L26 20 L14 20 L26 38 Z" fill="${body}" stroke="${trim}" stroke-width="2.2" />
                    <path d="M72 37 L106 37 L118 42 L68 42 Z" fill="#060B1E" stroke="#FACC15" stroke-width="1.5" />
                    <path d="M78 44 L54 64 L76 64 L104 44 Z" fill="${body}" stroke="${trim}" stroke-width="2" />
                    <path d="M6 42 L22 38 L22 46 Z" fill="#FF6B00" />
                    <circle cx="11" cy="42" r="5" fill="#FACC15" opacity="0.85" />
                </svg>`;
            case 'spaceship':
                return `<svg viewBox="0 0 180 86" width="${w}" height="${h}" fill="none" aria-hidden="true">
                    <path d="M22 44 L58 28 L128 32 L166 44 L128 56 L58 60 Z" fill="${body}" stroke="${trim}" stroke-width="2.2" />
                    <path d="M74 36 L118 39 L132 44 L118 49 L74 52 Z" fill="#060B1E" stroke="#FACC15" stroke-width="1.6" />
                    <path d="M46 31 L28 16 L66 28 Z" fill="${trim}" />
                    <path d="M46 57 L28 72 L66 60 Z" fill="${trim}" />
                    <path d="M8 44 L26 36 L26 52 Z" fill="#FF6B00" />
                    <circle cx="14" cy="44" r="6" fill="${trim}" opacity="0.7" />
                </svg>`;
            default:
                return '';
        }
    }

    function getTrophySvg(tier, unlocked) {
        const fill = !unlocked
            ? '#64748B'
            : tier === 'gold'
                ? '#FACC15'
                : tier === 'silver'
                    ? '#CBD5E1'
                    : '#FB923C';
        const stroke = !unlocked ? '#475569' : '#FFFFFF';
        return `<svg viewBox="0 0 36 36" width="30" height="30" fill="none" aria-hidden="true">
            <path d="M10 6h16v8a8 8 0 0 1-16 0V6z" fill="${fill}" stroke="${stroke}" stroke-width="1.6" />
            <path d="M10 9H6a3 3 0 0 0 3 5h1M26 9h4a3 3 0 0 1-3 5h-1" stroke="${fill}" stroke-width="2" />
            <path d="M18 22v5M12 29h12" stroke="${fill}" stroke-width="2.6" stroke-linecap="round" />
        </svg>`;
    }

    function drawCheckeredLine(ctx, x, topY, bottomY, cols = 2, cellSize = 10) {
        const rows = Math.ceil((bottomY - topY) / cellSize);
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                ctx.fillStyle = (r + c) % 2 === 0 ? '#FFFFFF' : '#0B132B';
                ctx.fillRect(x + c * cellSize, topY + r * cellSize, cellSize, cellSize);
            }
        }
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, topY, cols * cellSize, bottomY - topY);
    }

    function drawRoundedRectPath(ctx, x, y, w, h, r) {
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
            ctx.roundRect(x, y, w, h, r);
        } else {
            ctx.moveTo(x + r, y);
            ctx.lineTo(x + w - r, y);
            ctx.quadraticCurveTo(x + w, y, x + w, y + r);
            ctx.lineTo(x + w, y + h - r);
            ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
            ctx.lineTo(x + r, y + h);
            ctx.quadraticCurveTo(x, y + h, x, y + h - r);
            ctx.lineTo(x, y + r);
            ctx.quadraticCurveTo(x, y, x + r, y);
        }
    }

    function drawCanvasVehicle(ctx, vehicleId, x, y, scale, time, speedFactor, colorId = 'default') {
        const { body, trim } = getPalette(vehicleId, colorId);

        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);

        const bob = Math.sin(time * (4 + speedFactor * 8)) * (vehicleId === 'speedboat' ? 2.4 : 1.0);
        ctx.translate(0, bob);

        if (speedFactor > 0.05) {
            const flameLen = 14 + speedFactor * 36 + Math.sin(time * 32) * 5;
            const grad = ctx.createLinearGradient(-22 - flameLen, 0, -18, 0);
            grad.addColorStop(0, 'rgba(0, 240, 255, 0)');
            grad.addColorStop(0.55, trim);
            grad.addColorStop(1, '#FACC15');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(-20, -4);
            ctx.lineTo(-22 - flameLen, 0);
            ctx.lineTo(-20, 4);
            ctx.closePath();
            ctx.fill();
        }

        if (vehicleId === 'supercar') {
            ctx.fillStyle = body;
            ctx.strokeStyle = trim;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-36, 8);
            ctx.lineTo(-26, -6);
            ctx.lineTo(-4, -14);
            ctx.lineTo(18, -14);
            ctx.lineTo(36, -3);
            ctx.lineTo(42, 4);
            ctx.lineTo(40, 10);
            ctx.lineTo(-36, 10);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#060B1E';
            ctx.beginPath();
            ctx.moveTo(-8, -11);
            ctx.lineTo(14, -11);
            ctx.lineTo(24, -2);
            ctx.lineTo(-14, -2);
            ctx.closePath();
            ctx.fill();

            [-20, 20].forEach((wx) => {
                ctx.fillStyle = '#060B1E';
                ctx.beginPath();
                ctx.arc(wx, 11, 7.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = trim;
                ctx.lineWidth = 2;
                ctx.stroke();
                ctx.fillStyle = '#FACC15';
                ctx.beginPath();
                ctx.arc(wx, 11, 2.5, 0, Math.PI * 2);
                ctx.fill();
            });
        } else if (vehicleId === 'speedboat') {
            ctx.fillStyle = body;
            ctx.strokeStyle = trim;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-36, 6);
            ctx.lineTo(30, 6);
            ctx.lineTo(46, -4);
            ctx.lineTo(16, -9);
            ctx.lineTo(-18, -9);
            ctx.lineTo(-34, -2);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#060B1E';
            ctx.beginPath();
            ctx.moveTo(-8, -9);
            ctx.lineTo(10, -17);
            ctx.lineTo(24, -8);
            ctx.closePath();
            ctx.fill();

            ctx.strokeStyle = '#FACC15';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(-24, 0);
            ctx.lineTo(28, 0);
            ctx.stroke();
        } else if (vehicleId === 'motorcycle') {
            [-22, 22].forEach((wx) => {
                ctx.fillStyle = '#060B1E';
                ctx.beginPath();
                ctx.arc(wx, 10, 9, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = trim;
                ctx.lineWidth = 2.5;
                ctx.stroke();
            });
            ctx.fillStyle = body;
            ctx.strokeStyle = trim;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-24, 8);
            ctx.lineTo(-4, -8);
            ctx.lineTo(22, -9);
            ctx.lineTo(32, 3);
            ctx.lineTo(14, 10);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(6, -15, 5.5, 0, Math.PI * 2);
            ctx.fill();
        } else if (vehicleId === 'formula') {
            ctx.fillStyle = trim;
            ctx.fillRect(-38, -11, 7, 15);
            ctx.fillStyle = body;
            ctx.strokeStyle = trim;
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(-32, 8);
            ctx.lineTo(-10, -6);
            ctx.lineTo(12, -5);
            ctx.lineTo(42, 4);
            ctx.lineTo(42, 10);
            ctx.lineTo(-32, 10);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = trim;
            ctx.fillRect(35, 3, 12, 7);
            [-20, 22].forEach((wx) => {
                ctx.fillStyle = '#0B132B';
                ctx.beginPath();
                ctx.arc(wx, 10, 8, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = trim;
                ctx.lineWidth = 2.2;
                ctx.stroke();
            });
        } else if (vehicleId === 'aircraft') {
            ctx.fillStyle = body;
            ctx.strokeStyle = trim;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-36, 4);
            ctx.lineTo(-28, -16);
            ctx.lineTo(-16, -4);
            ctx.lineTo(26, -4);
            ctx.lineTo(46, 2);
            ctx.lineTo(24, 8);
            ctx.lineTo(-32, 8);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = trim;
            ctx.beginPath();
            ctx.moveTo(-6, 5);
            ctx.lineTo(-18, 17);
            ctx.lineTo(4, 17);
            ctx.lineTo(14, 5);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#FACC15';
            ctx.beginPath();
            ctx.ellipse(12, -4, 11, 3.5, 0, Math.PI, Math.PI * 2);
            ctx.fill();
        } else if (vehicleId === 'spaceship') {
            ctx.fillStyle = body;
            ctx.strokeStyle = trim;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-32, 0);
            ctx.lineTo(-12, -13);
            ctx.lineTo(22, -8);
            ctx.lineTo(44, 0);
            ctx.lineTo(22, 8);
            ctx.lineTo(-12, 13);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = trim;
            ctx.beginPath();
            ctx.moveTo(-18, -11);
            ctx.lineTo(-30, -21);
            ctx.lineTo(-4, -12);
            ctx.closePath();
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(-18, 11);
            ctx.lineTo(-30, 21);
            ctx.lineTo(-4, 12);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#FACC15';
            ctx.beginPath();
            ctx.ellipse(12, 0, 10, 4, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    }

    function drawEnvironmentBackground(ctx, vehicleId, w, h, scrollOffset) {
        if (vehicleId === 'supercar') {
            const sky = ctx.createLinearGradient(0, 0, 0, h);
            sky.addColorStop(0, '#05081a');
            sky.addColorStop(0.55, '#111b44');
            sky.addColorStop(1, '#1e1b4b');
            ctx.fillStyle = sky;
            ctx.fillRect(0, 0, w, h);

            const buildingW = 54;
            const shift = (scrollOffset * 0.35) % (buildingW * 4);
            for (let x = -shift - buildingW; x < w + buildingW; x += buildingW) {
                const idx = Math.abs(Math.round((x + shift) / buildingW));
                const bh = 38 + ((idx * 29) % 52);
                ctx.fillStyle = '#0b1437';
                ctx.fillRect(x, h * 0.56 - bh, buildingW - 6, bh);
                ctx.fillStyle = idx % 2 === 0 ? 'rgba(0,240,255,0.45)' : 'rgba(168,85,247,0.45)';
                ctx.fillRect(x + 8, h * 0.56 - bh + 8, 8, 8);
                ctx.fillRect(x + 24, h * 0.56 - bh + 20, 8, 8);
            }

            ctx.fillStyle = '#0f172a';
            ctx.fillRect(0, h * 0.56, w, h * 0.44);
            ctx.strokeStyle = '#00F0FF';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, h * 0.56);
            ctx.lineTo(w, h * 0.56);
            ctx.stroke();

            ctx.fillStyle = '#FACC15';
            const dashStep = 70;
            const dashShift = scrollOffset % dashStep;
            for (let x = -dashShift; x < w; x += dashStep) {
                ctx.fillRect(x, h * 0.77, 36, 4);
            }
        } else if (vehicleId === 'speedboat') {
            const sky = ctx.createLinearGradient(0, 0, 0, h);
            sky.addColorStop(0, '#071433');
            sky.addColorStop(0.45, '#0369a1');
            sky.addColorStop(0.55, '#0891b2');
            sky.addColorStop(1, '#082f49');
            ctx.fillStyle = sky;
            ctx.fillRect(0, 0, w, h);

            ctx.fillStyle = 'rgba(250, 204, 21, 0.28)';
            ctx.beginPath();
            ctx.arc(w * 0.78, h * 0.34, 34, 0, Math.PI * 2);
            ctx.fill();

            for (let layer = 0; layer < 3; layer++) {
                ctx.strokeStyle = layer === 0 ? '#22D3EE' : layer === 1 ? '#38BDF8' : '#7DD3FC';
                ctx.lineWidth = 2.5;
                ctx.beginPath();
                const baseY = h * (0.52 + layer * 0.14);
                for (let x = 0; x <= w; x += 18) {
                    const y = baseY + Math.sin((x + scrollOffset * (0.7 + layer * 0.3)) * 0.03 + layer) * 5;
                    if (x === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                ctx.stroke();
            }
        } else if (vehicleId === 'motorcycle') {
            const bg = ctx.createLinearGradient(0, 0, 0, h);
            bg.addColorStop(0, '#140624');
            bg.addColorStop(0.55, '#2e1065');
            bg.addColorStop(1, '#090d1f');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);

            ctx.fillStyle = '#111827';
            ctx.fillRect(0, h * 0.54, w, h * 0.46);

            const step = 80;
            const shift = scrollOffset % step;
            ctx.strokeStyle = '#FF6B00';
            ctx.lineWidth = 3;
            for (let x = -shift; x < w + step; x += step) {
                ctx.beginPath();
                ctx.moveTo(x, h * 0.65);
                ctx.lineTo(x + 16, h * 0.76);
                ctx.lineTo(x, h * 0.87);
                ctx.stroke();
            }
            ctx.strokeStyle = '#A855F7';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, h * 0.54);
            ctx.lineTo(w, h * 0.54);
            ctx.stroke();
        } else if (vehicleId === 'formula') {
            const bg = ctx.createLinearGradient(0, 0, 0, h);
            bg.addColorStop(0, '#0f172a');
            bg.addColorStop(0.5, '#1e293b');
            bg.addColorStop(1, '#111827');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);

            ctx.fillStyle = '#1f2937';
            ctx.fillRect(0, h * 0.50, w, h * 0.50);

            const kerbW = 36;
            const shift = scrollOffset % (kerbW * 2);
            for (let x = -shift - kerbW; x < w + kerbW; x += kerbW) {
                const idx = Math.round((x + shift) / kerbW);
                ctx.fillStyle = idx % 2 === 0 ? '#FF2A54' : '#FFFFFF';
                ctx.fillRect(x, h * 0.50, kerbW, 8);
                ctx.fillRect(x, h - 10, kerbW, 10);
            }

            ctx.fillStyle = 'rgba(250, 204, 21, 0.5)';
            for (let x = -(scrollOffset % 64); x < w; x += 64) {
                ctx.fillRect(x, h * 0.74, 30, 3);
            }
        } else if (vehicleId === 'aircraft') {
            const sky = ctx.createLinearGradient(0, 0, 0, h);
            sky.addColorStop(0, '#0c4a6e');
            sky.addColorStop(0.5, '#0284c7');
            sky.addColorStop(1, '#38bdf8');
            ctx.fillStyle = sky;
            ctx.fillRect(0, 0, w, h);

            const cloudStep = 170;
            const shift = (scrollOffset * 0.65) % cloudStep;
            ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
            for (let x = -shift - 80; x < w + 120; x += cloudStep) {
                const cy = 36 + (Math.abs(Math.round((x + shift) / cloudStep)) % 3) * 44;
                ctx.beginPath();
                ctx.arc(x, cy, 22, 0, Math.PI * 2);
                ctx.arc(x + 22, cy - 6, 26, 0, Math.PI * 2);
                ctx.arc(x + 48, cy, 20, 0, Math.PI * 2);
                ctx.fill();
            }

            ctx.strokeStyle = 'rgba(250, 204, 21, 0.35)';
            ctx.setLineDash([16, 14]);
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, h * 0.62);
            ctx.lineTo(w, h * 0.62);
            ctx.stroke();
            ctx.setLineDash([]);
        } else if (vehicleId === 'spaceship') {
            const space = ctx.createLinearGradient(0, 0, w, h);
            space.addColorStop(0, '#040615');
            space.addColorStop(0.55, '#1e1042');
            space.addColorStop(1, '#091538');
            ctx.fillStyle = space;
            ctx.fillRect(0, 0, w, h);

            ctx.fillStyle = 'rgba(139, 92, 246, 0.35)';
            ctx.beginPath();
            ctx.arc(w * 0.72, h * 0.34, 28, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = 'rgba(0, 240, 255, 0.5)';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.ellipse(w * 0.72, h * 0.34, 46, 10, -0.25, 0, Math.PI * 2);
            ctx.stroke();

            for (let i = 0; i < 42; i++) {
                const rawX = (i * 97) - scrollOffset * (0.4 + (i % 3) * 0.35);
                const sx = ((rawX % w) + w) % w;
                const sy = (i * 53) % (h - 14) + 7;
                const r = i % 3 === 0 ? 2 : 1.2;
                ctx.fillStyle = i % 4 === 0 ? '#00F0FF' : '#FFFFFF';
                ctx.beginPath();
                ctx.arc(sx, sy, r, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }

    function createHeroTrackRenderer(canvas) {
        if (!canvas) return { destroy() {} };
        const ctx = canvas.getContext('2d');
        let rafId = 0;
        const start = performance.now();

        const racers = [
            { id: 'supercar', laneY: 54, baseSpeed: 0.22, phase: 0.1, color: 'cyan' },
            { id: 'formula', laneY: 118, baseSpeed: 0.27, phase: 1.4, color: 'crimson' },
            { id: 'spaceship', laneY: 184, baseSpeed: 0.31, phase: 2.3, color: 'purple' }
        ];

        function draw(now) {
            const t = (now - start) / 1000;
            const w = canvas.width;
            const h = canvas.height;

            const bg = ctx.createLinearGradient(0, 0, 0, h);
            bg.addColorStop(0, '#070c26');
            bg.addColorStop(1, '#101b47');
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);

            const dashShift = (t * 190) % 64;
            ctx.strokeStyle = 'rgba(0, 240, 255, 0.26)';
            ctx.lineWidth = 2;
            [86, 152].forEach((ly) => {
                ctx.beginPath();
                for (let x = -dashShift; x < w; x += 64) {
                    ctx.moveTo(x, ly);
                    ctx.lineTo(x + 32, ly);
                }
                ctx.stroke();
            });

            drawCheckeredLine(ctx, w - 42, 16, h - 16, 2, 11);

            racers.forEach((r) => {
                const cycle = (t * r.baseSpeed + r.phase) % 1.25;
                const x = -40 + cycle * (w + 60);
                drawCanvasVehicle(ctx, r.id, x, r.laneY, 0.92, t, 0.85, r.color);
            });

            rafId = requestAnimationFrame(draw);
        }

        rafId = requestAnimationFrame(draw);
        return {
            destroy() {
                cancelAnimationFrame(rafId);
            }
        };
    }

    function drawCountdownPreview(canvas, vehicleId, colorId = 'default') {
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const w = canvas.width;
        const h = canvas.height;
        drawEnvironmentBackground(ctx, vehicleId, w, h, 0);
        drawCheckeredLine(ctx, 64, 14, h - 14, 2, 9);
        drawCanvasVehicle(ctx, vehicleId, 128, h * 0.62, 1.08, performance.now() / 1000, 0.35, colorId);
    }

    function createRaceTrackRenderer(canvas, vehicleId, colorId = 'default') {
        const ctx = canvas.getContext('2d');
        let rafId = 0;
        let running = true;
        let lastFrame = performance.now();

        let targetProgress = 0;
        let visualProgress = 0;
        let liveWpm = 0;
        let visualWpm = 0;
        let scrollOffset = 0;
        const particles = [];

        function updateState(progress, wpm) {
            targetProgress = Math.max(0, Math.min(1, progress));
            liveWpm = Math.max(0, wpm);
        }

        function spawnParticle(vx, vy, color, speedFactor) {
            if (particles.length > 55) return;
            particles.push({
                x: vx - 28,
                y: vy + (Math.random() - 0.5) * 14,
                vx: -(80 + speedFactor * 220 + Math.random() * 60),
                vy: (Math.random() - 0.5) * 28,
                life: 1,
                size: 2 + Math.random() * 3.5,
                color
            });
        }

        function frame(now) {
            if (!running) return;
            const dt = Math.min(0.05, (now - lastFrame) / 1000);
            lastFrame = now;
            const t = now / 1000;

            visualProgress += (targetProgress - visualProgress) * Math.min(1, dt * 8);
            visualWpm += (liveWpm - visualWpm) * Math.min(1, dt * 6);

            const speedFactor = Math.min(1.4, visualWpm / 90);
            scrollOffset += (36 + visualWpm * 4.2) * dt;

            const w = canvas.width;
            const h = canvas.height;

            drawEnvironmentBackground(ctx, vehicleId, w, h, scrollOffset);

            const startX = 68;
            const finishX = w - 68;
            [0.25, 0.5, 0.75].forEach((m) => {
                const mx = startX + (finishX - startX) * m;
                ctx.strokeStyle = 'rgba(255,255,255,0.14)';
                ctx.setLineDash([5, 5]);
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(mx, 18);
                ctx.lineTo(mx, h - 18);
                ctx.stroke();
                ctx.setLineDash([]);
            });

            drawCheckeredLine(ctx, finishX, 18, h - 18, 2, 10);

            const vehicleX = startX + (finishX - startX) * visualProgress;
            const vehicleY = vehicleId === 'aircraft' || vehicleId === 'spaceship' ? h * 0.50 : h * 0.68;

            const { trim } = getPalette(vehicleId, colorId);
            if (visualWpm > 4 && Math.random() < 0.45 + speedFactor * 0.5) {
                spawnParticle(vehicleX, vehicleY, trim, speedFactor);
            }

            for (let i = particles.length - 1; i >= 0; i--) {
                const p = particles[i];
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                p.life -= dt * 2.2;
                if (p.life <= 0) {
                    particles.splice(i, 1);
                    continue;
                }
                ctx.globalAlpha = p.life;
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
                ctx.globalAlpha = 1;
            }

            drawCanvasVehicle(ctx, vehicleId, vehicleX, vehicleY, 1.15, t, speedFactor, colorId);

            ctx.fillStyle = 'rgba(6, 11, 30, 0.76)';
            ctx.strokeStyle = 'rgba(0, 240, 255, 0.45)';
            ctx.lineWidth = 1.5;
            drawRoundedRectPath(ctx, 14, 14, 134, 34, 17);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#00F0FF';
            ctx.font = '700 13px "Orbitron", sans-serif';
            ctx.fillText(`${Math.round(visualWpm)} WPM`, 28, 36);

            rafId = requestAnimationFrame(frame);
        }

        rafId = requestAnimationFrame(frame);

        return {
            updateState,
            destroy() {
                running = false;
                cancelAnimationFrame(rafId);
            }
        };
    }

    function createResultsFinishRenderer(canvas, vehicleId, colorId = 'default') {
        if (!canvas) return { destroy() {} };
        const ctx = canvas.getContext('2d');
        let rafId = 0;
        let running = true;
        const start = performance.now();

        const confetti = Array.from({ length: 34 }, (_, i) => ({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vy: 28 + Math.random() * 44,
            vx: (Math.random() - 0.5) * 36,
            color: ['#00F0FF', '#FACC15', '#FF6B00', '#A855F7', '#10B981'][i % 5],
            size: 4 + (i % 4)
        }));

        function frame(now) {
            if (!running) return;
            const elapsed = (now - start) / 1000;
            const w = canvas.width;
            const h = canvas.height;

            drawEnvironmentBackground(ctx, vehicleId, w, h, elapsed * 140);
            drawCheckeredLine(ctx, w * 0.66, 16, h - 16, 2, 10);

            const progress = Math.min(1, elapsed / 1.15);
            const eased = 1 - Math.pow(1 - progress, 3);
            const vx = 70 + (w * 0.72 - 70) * eased;
            const vy = vehicleId === 'aircraft' || vehicleId === 'spaceship' ? h * 0.50 : h * 0.66;

            drawCanvasVehicle(ctx, vehicleId, vx, vy, 1.2, elapsed, progress < 1 ? 1.1 : 0.35, colorId);

            confetti.forEach((c) => {
                c.y += c.vy * 0.016;
                c.x += c.vx * 0.016;
                if (c.y > h) c.y = -6;
                if (c.x < 0) c.x = w;
                if (c.x > w) c.x = 0;
                ctx.fillStyle = c.color;
                ctx.fillRect(c.x, c.y, c.size, c.size * 0.6);
            });

            rafId = requestAnimationFrame(frame);
        }

        rafId = requestAnimationFrame(frame);
        return {
            destroy() {
                running = false;
                cancelAnimationFrame(rafId);
            }
        };
    }

    function launchConfetti(canvas) {
        if (!canvas) return;
        canvas.width = global.innerWidth;
        canvas.height = global.innerHeight;
        canvas.classList.remove('hidden');

        const ctx = canvas.getContext('2d');
        const colors = ['#00F0FF', '#FACC15', '#FF6B00', '#A855F7', '#10B981', '#FF2A54'];
        const pieces = Array.from({ length: 110 }, (_, i) => ({
            x: Math.random() * canvas.width,
            y: -20 - Math.random() * 240,
            vx: (Math.random() - 0.5) * 220,
            vy: 160 + Math.random() * 240,
            rot: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 9,
            size: 6 + (i % 6),
            color: colors[i % colors.length]
        }));

        const start = performance.now();
        let last = start;

        function tick(now) {
            const elapsed = now - start;
            const dt = Math.min(0.05, (now - last) / 1000);
            last = now;

            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const fade = elapsed > 2200 ? Math.max(0, 1 - (elapsed - 2200) / 700) : 1;

            pieces.forEach((p) => {
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                p.vy += 90 * dt;
                p.rot += p.vRot * dt;

                ctx.save();
                ctx.globalAlpha = fade;
                ctx.translate(p.x, p.y);
                ctx.rotate(p.rot);
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.6);
                ctx.restore();
            });

            if (elapsed < 2900) {
                requestAnimationFrame(tick);
            } else {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                canvas.classList.add('hidden');
            }
        }
        requestAnimationFrame(tick);
    }

    function drawProfileProgressChart(canvas, history) {
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        const races = [...(history || [])].slice(0, 15).reverse();

        ctx.fillStyle = '#070c24';
        ctx.fillRect(0, 0, w, h);

        const padL = 52;
        const padR = 46;
        const padT = 26;
        const padB = 34;
        const chartW = w - padL - padR;
        const chartH = h - padT - padB;

        ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
        ctx.lineWidth = 1;
        for (let i = 0; i <= 4; i++) {
            const gy = padT + (chartH / 4) * i;
            ctx.beginPath();
            ctx.moveTo(padL, gy);
            ctx.lineTo(w - padR, gy);
            ctx.stroke();
        }

        if (races.length === 0) {
            ctx.fillStyle = '#94a3b8';
            ctx.font = '600 14px "Space Grotesk", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Complete a race to plot your speed and accuracy progress!', w / 2, h / 2);
            ctx.textAlign = 'left';
            return;
        }

        const maxWpm = Math.max(80, Math.ceil(Math.max(...races.map((r) => r.wpm)) / 20) * 20);

        ctx.fillStyle = '#94a3b8';
        ctx.font = '600 11px "JetBrains Mono", monospace';
        for (let i = 0; i <= 4; i++) {
            const gy = padT + (chartH / 4) * i;
            const wpmVal = Math.round(maxWpm - (maxWpm / 4) * i);
            const accVal = 100 - 25 * i;
            ctx.textAlign = 'right';
            ctx.fillText(String(wpmVal), padL - 8, gy + 4);
            ctx.textAlign = 'left';
            ctx.fillText(`${accVal}%`, w - padR + 8, gy + 4);
        }

        const getX = (idx) => (races.length === 1 ? padL + chartW / 2 : padL + (idx / (races.length - 1)) * chartW);
        const getWpmY = (wpm) => padT + chartH - (Math.min(wpm, maxWpm) / maxWpm) * chartH;
        const getAccY = (acc) => padT + chartH - (Math.min(100, Math.max(0, acc)) / 100) * chartH;

        if (races.length > 1) {
            const areaGrad = ctx.createLinearGradient(0, padT, 0, padT + chartH);
            areaGrad.addColorStop(0, 'rgba(0, 240, 255, 0.28)');
            areaGrad.addColorStop(1, 'rgba(0, 240, 255, 0.01)');
            ctx.fillStyle = areaGrad;
            ctx.beginPath();
            ctx.moveTo(getX(0), padT + chartH);
            races.forEach((r, idx) => ctx.lineTo(getX(idx), getWpmY(r.wpm)));
            ctx.lineTo(getX(races.length - 1), padT + chartH);
            ctx.closePath();
            ctx.fill();
        }

        ctx.strokeStyle = '#A855F7';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        races.forEach((r, idx) => {
            const x = getX(idx);
            const y = getAccY(r.accuracy);
            if (idx === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.stroke();

        ctx.strokeStyle = '#00F0FF';
        ctx.lineWidth = 3;
        ctx.beginPath();
        races.forEach((r, idx) => {
            const x = getX(idx);
            const y = getWpmY(r.wpm);
            if (idx === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.stroke();

        ctx.textAlign = 'center';
        races.forEach((r, idx) => {
            const x = getX(idx);
            const wy = getWpmY(r.wpm);
            const ay = getAccY(r.accuracy);

            ctx.fillStyle = '#A855F7';
            ctx.beginPath();
            ctx.arc(x, ay, 4, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#00F0FF';
            ctx.beginPath();
            ctx.arc(x, wy, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#060b1e';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            ctx.fillStyle = '#f8fafc';
            ctx.font = '700 10px "JetBrains Mono", monospace';
            ctx.fillText(`${r.wpm}`, x, Math.max(14, wy - 10));

            ctx.fillStyle = '#94a3b8';
            ctx.fillText(`R${idx + 1}`, x, h - 10);
        });
        ctx.textAlign = 'left';
    }

    global.TypeStormVisuals = {
        getVehicleSvg,
        getTrophySvg,
        createHeroTrackRenderer,
        drawCountdownPreview,
        createRaceTrackRenderer,
        createResultsFinishRenderer,
        launchConfetti,
        drawProfileProgressChart
    };
})(window);
