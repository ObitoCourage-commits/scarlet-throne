// ============================================================
// DOOM WEB CLONE - Raycasting Engine
// ============================================================

const Engine = {
    screen: null,
    ctx: null,
    width: 0,
    height: 0,
    fov: Math.PI / 3,
    halfFov: 0,
    numRays: 0,
    textures: {},
    wallTex: null,
    imageData: null,
    buf: null,
    zbuffer: [],
    floorColor: '#3a3a3a',
    ceilColor: '#1a1a1a',

    init(canvas) {
        this.screen = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = canvas.width = 800;
        this.height = canvas.height = 600;
        this.halfFov = this.fov / 2;
        this.numRays = Math.floor(this.width / 2);
        this.imageData = this.ctx.createImageData(this.width, this.height);
        this.buf = new Uint32Array(this.imageData.data.buffer);
        this.zbuffer = new Float32Array(this.numRays);
    },

    drawRect(x, y, w, h, color) {
        this.ctx.fillStyle = color;
        this.ctx.fillRect(x, y, w, h);
    },

    clear() {
        this.drawRect(0, 0, this.width, Math.floor(this.height / 2), this.ceilColor);
        this.drawRect(0, Math.floor(this.height / 2), this.width, Math.floor(this.height / 2), this.floorColor);
    },

    render(gameState) {
        const { player, map, enemies, projectiles, sprites, shake } = gameState;
        this.clear();
        this.zbuffer.fill(0);

        this.ctx.save();
        if (shake > 0) {
            const intensity = shake * 4;
            this.ctx.translate(
                (Math.random() - 0.5) * intensity,
                (Math.random() - 0.5) * intensity
            );
        }

        // --- Raycasting ---
        const rayAngleStep = this.fov / this.numRays;
        const startAngle = player.angle - this.halfFov;

        for (let i = 0; i < this.numRays; i++) {
            const angle = startAngle + i * rayAngleStep;
            const cosA = Math.cos(angle);
            const sinA = Math.sin(angle);

            // DDA algorithm
            let mapX = Math.floor(player.x);
            let mapY = Math.floor(player.y);
            const deltaDistX = cosA === 0 ? 1e30 : Math.abs(1 / cosA);
            const deltaDistY = sinA === 0 ? 1e30 : Math.abs(1 / sinA);

            const stepX = cosA > 0 ? 1 : -1;
            const stepY = sinA > 0 ? 1 : -1;

            let sideDistX = cosA > 0 ? (mapX + 1 - player.x) * deltaDistX : (player.x - mapX) * deltaDistX;
            let sideDistY = sinA > 0 ? (mapY + 1 - player.y) * deltaDistY : (player.y - mapY) * deltaDistY;

            let hit = false;
            let side = 0;
            let maxDist = 20;

            while (!hit && maxDist > 0) {
                maxDist -= 0.01;
                if (sideDistX < sideDistY) {
                    sideDistX += deltaDistX;
                    mapX += stepX;
                    side = 0;
                } else {
                    sideDistY += deltaDistY;
                    mapY += stepY;
                    side = 1;
                }
                if (mapX < 0 || mapX >= map.width || mapY < 0 || mapY >= map.height) {
                    hit = true;
                    continue;
                }
                if (map.grid[mapY][mapX] > 0) hit = true;
            }

            let perpDist = side === 0
                ? (mapX - player.x + (1 - stepX) / 2) / cosA
                : (mapY - player.y + (1 - stepY) / 2) / sinA;

            if (perpDist < 0.01) perpDist = 0.01;
            this.zbuffer[i] = perpDist;

            const wallHeight = Math.floor(this.height / perpDist);
            const wallTop = Math.floor(this.height / 2 - wallHeight / 2);
            const wallBottom = Math.floor(this.height / 2 + wallHeight / 2);

            // Wall color based on map value and side
            const mapVal = mapX >= 0 && mapX < map.width && mapY >= 0 && mapY < map.height
                ? map.grid[mapY][mapX] : 1;

            let shades = ['#660000', '#884422', '#886644', '#666666', '#555500', '#444466'];
            let base = shades[(mapVal - 1) % shades.length];

            // Darken for different side
            if (side === 1) {
                base = this.darken(base, 0.6);
            }
            // Distance darkening
            const darkFactor = Math.min(1, 1 / (perpDist * 0.3 + 0.3));
            const finalColor = this.darken(base, darkFactor);

            const x = i * 2;
            // Ceiling
            this.drawRect(x, 0, 2, wallTop, this.ceilColor);
            // Wall
            this.drawRect(x, wallTop, 2, wallBottom - wallTop, finalColor);
            // Floor
            this.drawRect(x, wallBottom, 2, this.height - wallBottom, this.floorColor);
        }

        // --- Draw Sprites (enemies, items) ---
        this.renderSprites(gameState);

        // --- Draw Projectiles ---
        this.renderProjectiles(gameState);

        this.ctx.restore();
    },

    renderSprites(gameState) {
        const { player, enemies, map } = gameState;
        const spriteList = [];

        for (const e of enemies) {
            if (e.dead && e.deathTimer <= 0) {
                const dx = e.x - player.x;
                const dy = e.y - player.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                const angle = Math.atan2(dy, dx) - player.angle;
                let spriteAngle = angle;
                while (spriteAngle > Math.PI) spriteAngle -= 2 * Math.PI;
                while (spriteAngle < -Math.PI) spriteAngle += 2 * Math.PI;
                if (Math.abs(spriteAngle) > this.halfFov + 0.1) continue;
                spriteList.push({ obj: e, dist, angle: spriteAngle, type: 'corpse' });
                continue;
            }
            if (e.dead) { // dying animation
                const dx = e.x - player.x;
                const dy = e.y - player.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                const angle = Math.atan2(dy, dx) - player.angle;
                let spriteAngle = angle;
                while (spriteAngle > Math.PI) spriteAngle -= 2 * Math.PI;
                while (spriteAngle < -Math.PI) spriteAngle += 2 * Math.PI;
                if (Math.abs(spriteAngle) > this.halfFov + 0.1) continue;
                spriteList.push({ obj: e, dist, angle: spriteAngle, type: 'dying' });
                continue;
            }
            const dx = e.x - player.x;
            const dy = e.y - player.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const angle = Math.atan2(dy, dx) - player.angle;
            let spriteAngle = angle;
            while (spriteAngle > Math.PI) spriteAngle -= 2 * Math.PI;
            while (spriteAngle < -Math.PI) spriteAngle += 2 * Math.PI;

            if (Math.abs(spriteAngle) > this.halfFov + 0.1) continue;
            if (dist < 0.3) continue;

            spriteList.push({ obj: e, dist, angle: spriteAngle, type: 'enemy' });
        }

        spriteList.sort((a, b) => b.dist - a.dist);

        const ctx = this.ctx;
        for (const s of spriteList) {
            const e = s.obj;
            const scale = e.size || 1;
            const spriteHeight = Math.floor(this.height / s.dist * scale);
            const spriteWidth = spriteHeight;
            const screenX = Math.floor(this.width / 2 + (s.angle / this.halfFov) * (this.width / 2) - spriteWidth / 2);
            const screenY = Math.floor(this.height / 2 - spriteHeight / 2);

            const midRay = Math.floor(((s.angle / this.halfFov) * (this.width / 2) + this.width / 2) / 2);
            const rayIndex = Math.max(0, Math.min(this.numRays - 1, midRay));
            if (s.dist > this.zbuffer[rayIndex] + 0.1) continue;

            const size = Math.max(4, spriteWidth);
            const ex = Math.max(0, Math.min(this.width - size, screenX));
            const ey = Math.max(0, screenY);
            const ew = Math.min(size, this.width - ex);
            const eh = Math.min(size + 10, this.height - ey);

            const darkFactor = Math.min(1, 1 / (s.dist * 0.25 + 0.5));

            if (s.type === 'corpse') {
                // Flat corpse on ground
                const corpseH = Math.max(4, eh * 0.2);
                const corpseY = ey + eh - corpseH;
                ctx.fillStyle = this.darken('#444444', darkFactor);
                ctx.fillRect(ex, corpseY, ew, corpseH);
                // Slightly darker outline
                ctx.fillStyle = this.darken('#333333', darkFactor);
                ctx.fillRect(ex, corpseY, ew, 1);
                continue;
            }

            if (e.deathTimer > 0) {
                // Death animation: squish + red flash
                const progress = 1 - e.deathTimer / 0.6;
                const squish = 1 - progress * 0.7;
                const animH = Math.max(4, eh * squish);
                const animY = ey + eh - animH;
                ctx.fillStyle = this.darken('#ff0000', darkFactor * (1 - progress * 0.6));
                ctx.fillRect(ex, animY, ew, animH);
                if (e.deathTimer <= 0.01) e.deathTimer = 0;
                continue;
            }

            if (e.type === 0) this.drawZombie(ctx, ex, ey, ew, eh, darkFactor);
            else if (e.type === 1) this.drawImp(ctx, ex, ey, ew, eh, darkFactor);
            else if (e.type === 2) this.drawDemon(ctx, ex, ey, ew, eh, darkFactor);
            else if (e.type === 3) this.drawBaron(ctx, ex, ey, ew, eh, darkFactor);
            else if (e.type === 4) this.drawCyberdemon(ctx, ex, ey, ew, eh, darkFactor);
            else if (e.type === 5) this.drawCacodemon(ctx, ex, ey, ew, eh, darkFactor);
            else if (e.type === 6) this.drawLostSoul(ctx, ex, ey, ew, eh, darkFactor);
            else if (e.type === 7) this.drawMancubus(ctx, ex, ey, ew, eh, darkFactor);

            // Health bar above enemy
            if (e.maxHp > 0) {
                const barW = Math.max(16, ew);
                const barH = 4;
                const barX = ex + (ew - barW) / 2;
                const barY = ey - 10;
                const hpRatio = e.hp / e.maxHp;

                ctx.fillStyle = '#333';
                ctx.fillRect(barX, barY, barW, barH);
                const hpColor = hpRatio > 0.5 ? '#00ff00' : hpRatio > 0.25 ? '#ffcc00' : '#ff0000';
                ctx.fillStyle = hpColor;
                ctx.fillRect(barX + 1, barY + 1, (barW - 2) * hpRatio, barH - 2);
            }
        }
    },

    drawZombie(ctx, x, y, w, h, dark) {
        const c = (col) => this.darken(col, dark);
        // Body (green-brown humanoid)
        ctx.fillStyle = c('#6b6b4a');
        ctx.fillRect(x + w * 0.15, y + h * 0.3, w * 0.7, h * 0.65);

        // Head
        ctx.fillStyle = c('#8a7a5a');
        ctx.fillRect(x + w * 0.25, y + h * 0.05, w * 0.5, h * 0.3);

        // Eyes - hollow, vacant
        const eyeS = Math.max(2, w * 0.12);
        ctx.fillStyle = c('#ffff88');
        ctx.fillRect(x + w * 0.3, y + h * 0.13, eyeS, eyeS);
        ctx.fillRect(x + w * 0.55, y + h * 0.13, eyeS, eyeS);
        ctx.fillStyle = c('#220000');
        ctx.fillRect(x + w * 0.3 + 1, y + h * 0.13 + 1, Math.max(1, eyeS - 2), Math.max(1, eyeS - 2));
        ctx.fillRect(x + w * 0.55 + 1, y + h * 0.13 + 1, Math.max(1, eyeS - 2), Math.max(1, eyeS - 2));

        // Mouth - open groan
        ctx.fillStyle = c('#442200');
        ctx.fillRect(x + w * 0.35, y + h * 0.25, w * 0.3, h * 0.08);

        // Arms
        ctx.fillStyle = c('#7a6a4a');
        ctx.fillRect(x, y + h * 0.35, w * 0.2, h * 0.3);
        ctx.fillRect(x + w * 0.8, y + h * 0.35, w * 0.2, h * 0.2);

        // Legs
        ctx.fillStyle = c('#5a5a3a');
        ctx.fillRect(x + w * 0.2, y + h * 0.8, w * 0.25, h * 0.2);
        ctx.fillRect(x + w * 0.55, y + h * 0.8, w * 0.25, h * 0.2);

        // Shoes
        ctx.fillStyle = c('#333322');
        ctx.fillRect(x + w * 0.15, y + h * 0.92, w * 0.3, h * 0.1);
        ctx.fillRect(x + w * 0.55, y + h * 0.92, w * 0.3, h * 0.1);
    },

    drawImp(ctx, x, y, w, h, dark) {
        const c = (col) => this.darken(col, dark);
        // Body (orange-red, hunched)
        ctx.fillStyle = c('#cc6633');
        ctx.fillRect(x + w * 0.1, y + h * 0.35, w * 0.8, h * 0.55);

        // Head
        ctx.fillStyle = c('#dd7733');
        ctx.beginPath();
        ctx.ellipse(x + w * 0.5, y + h * 0.18, w * 0.32, h * 0.2, 0, 0, Math.PI * 2);
        ctx.fill();

        // Horns (curved up)
        ctx.fillStyle = c('#555555');
        ctx.beginPath();
        ctx.moveTo(x + w * 0.2, y + h * 0.1);
        ctx.lineTo(x + w * 0.15, y - h * 0.05);
        ctx.lineTo(x + w * 0.28, y + h * 0.08);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x + w * 0.8, y + h * 0.1);
        ctx.lineTo(x + w * 0.85, y - h * 0.05);
        ctx.lineTo(x + w * 0.72, y + h * 0.08);
        ctx.fill();

        // Eyes - glowing yellow
        const eyeS = Math.max(2, w * 0.1);
        ctx.fillStyle = c('#ffcc00');
        ctx.fillRect(x + w * 0.28, y + h * 0.14, eyeS, eyeS);
        ctx.fillRect(x + w * 0.58, y + h * 0.14, eyeS, eyeS);
        ctx.fillStyle = c('#330000');
        ctx.fillRect(x + w * 0.28 + 1, y + h * 0.14 + 1, Math.max(1, eyeS - 2), Math.max(1, eyeS - 2));
        ctx.fillRect(x + w * 0.58 + 1, y + h * 0.14 + 1, Math.max(1, eyeS - 2), Math.max(1, eyeS - 2));

        // Snout
        ctx.fillStyle = c('#aa5522');
        ctx.fillRect(x + w * 0.35, y + h * 0.22, w * 0.3, h * 0.1);

        // Claws (arms raised)
        ctx.fillStyle = c('#884422');
        ctx.fillRect(x, y + h * 0.38, w * 0.15, h * 0.25);
        ctx.fillRect(x + w * 0.85, y + h * 0.38, w * 0.15, h * 0.25);

        // Claw tips
        ctx.fillStyle = c('#664411');
        ctx.fillRect(x - w * 0.02, y + h * 0.38, w * 0.08, h * 0.08);
        ctx.fillRect(x + w * 0.94, y + h * 0.38, w * 0.08, h * 0.08);

        // Legs
        ctx.fillStyle = c('#995522');
        ctx.fillRect(x + w * 0.2, y + h * 0.8, w * 0.22, h * 0.2);
        ctx.fillRect(x + w * 0.58, y + h * 0.8, w * 0.22, h * 0.2);

        // Hooves
        ctx.fillStyle = c('#554433');
        ctx.fillRect(x + w * 0.18, y + h * 0.93, w * 0.26, h * 0.08);
        ctx.fillRect(x + w * 0.56, y + h * 0.93, w * 0.26, h * 0.08);
    },

    drawDemon(ctx, x, y, w, h, dark) {
        const c = (col) => this.darken(col, dark);
        // Body (green, bulky)
        ctx.fillStyle = c('#338833');
        ctx.fillRect(x + w * 0.05, y + h * 0.35, w * 0.9, h * 0.55);

        // Big head
        ctx.fillStyle = c('#44aa44');
        ctx.fillRect(x + w * 0.15, y + h * 0.02, w * 0.7, h * 0.35);

        // Small horns
        ctx.fillStyle = c('#665544');
        ctx.fillRect(x + w * 0.2, y + h * 0.02, w * 0.08, h * 0.1);
        ctx.fillRect(x + w * 0.72, y + h * 0.02, w * 0.08, h * 0.1);

        // Eyes - small, angry
        const eyeS = Math.max(2, w * 0.08);
        ctx.fillStyle = c('#ff4444');
        ctx.fillRect(x + w * 0.3, y + h * 0.1, eyeS, eyeS);
        ctx.fillRect(x + w * 0.6, y + h * 0.1, eyeS, eyeS);
        ctx.fillStyle = c('#220000');
        ctx.fillRect(x + w * 0.3 + 1, y + h * 0.1 + 1, Math.max(1, eyeS - 2), Math.max(1, eyeS - 2));
        ctx.fillRect(x + w * 0.6 + 1, y + h * 0.1 + 1, Math.max(1, eyeS - 2), Math.max(1, eyeS - 2));

        // Wide mouth with teeth
        ctx.fillStyle = c('#226622');
        ctx.fillRect(x + w * 0.25, y + h * 0.25, w * 0.5, h * 0.1);
        ctx.fillStyle = c('#ffffff');
        const t = Math.max(1, w * 0.04);
        for (let i = 0; i < 5; i++) {
            ctx.fillRect(x + w * 0.27 + i * w * 0.1, y + h * 0.25, t, h * 0.04);
            ctx.fillRect(x + w * 0.27 + i * w * 0.1, y + h * 0.31, t, h * 0.04);
        }

        // Thick arms
        ctx.fillStyle = c('#338833');
        ctx.fillRect(x - w * 0.05, y + h * 0.4, w * 0.15, h * 0.3);
        ctx.fillRect(x + w * 0.9, y + h * 0.4, w * 0.15, h * 0.3);

        // Fists
        ctx.fillStyle = c('#55bb55');
        ctx.fillRect(x - w * 0.08, y + h * 0.38, w * 0.12, h * 0.15);
        ctx.fillRect(x + w * 0.96, y + h * 0.38, w * 0.12, h * 0.15);

        // Thick legs
        ctx.fillStyle = c('#227722');
        ctx.fillRect(x + w * 0.15, y + h * 0.8, w * 0.28, h * 0.2);
        ctx.fillRect(x + w * 0.57, y + h * 0.8, w * 0.28, h * 0.2);

        // Big feet
        ctx.fillStyle = c('#116611');
        ctx.fillRect(x + w * 0.1, y + h * 0.93, w * 0.35, h * 0.08);
        ctx.fillRect(x + w * 0.55, y + h * 0.93, w * 0.35, h * 0.08);
    },

    drawBaron(ctx, x, y, w, h, dark) {
        const c = (col) => this.darken(col, dark);
        // Body (purple, large)
        ctx.fillStyle = c('#884488');
        ctx.fillRect(x + w * 0.08, y + h * 0.3, w * 0.84, h * 0.6);

        // Head
        ctx.fillStyle = c('#aa55aa');
        ctx.fillRect(x + w * 0.2, y, w * 0.6, h * 0.35);

        // Large horns (ram-like)
        ctx.fillStyle = c('#665566');
        ctx.beginPath();
        ctx.moveTo(x + w * 0.05, y + h * 0.05);
        ctx.lineTo(x + w * 0.15, y - h * 0.1);
        ctx.lineTo(x + w * 0.3, y + h * 0.03);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x + w * 0.95, y + h * 0.05);
        ctx.lineTo(x + w * 0.85, y - h * 0.1);
        ctx.lineTo(x + w * 0.7, y + h * 0.03);
        ctx.fill();

        // Eyes - pure red glow
        const eyeS = Math.max(2, w * 0.12);
        ctx.fillStyle = c('#ff3333');
        ctx.fillRect(x + w * 0.28, y + h * 0.08, eyeS, eyeS);
        ctx.fillRect(x + w * 0.58, y + h * 0.08, eyeS, eyeS);
        ctx.fillStyle = c('#550000');
        ctx.fillRect(x + w * 0.28 + 1, y + h * 0.08 + 1, Math.max(1, eyeS - 2), Math.max(1, eyeS - 2));
        ctx.fillRect(x + w * 0.58 + 1, y + h * 0.08 + 1, Math.max(1, eyeS - 2), Math.max(1, eyeS - 2));

        // Angry mouth
        ctx.fillStyle = c('#662266');
        ctx.fillRect(x + w * 0.3, y + h * 0.22, w * 0.4, h * 0.1);
        ctx.fillStyle = c('#ffffff');
        const t = Math.max(1, w * 0.05);
        for (let i = 0; i < 6; i++) {
            ctx.fillRect(x + w * 0.32 + i * w * 0.07, y + h * 0.22, t, h * 0.04);
            ctx.fillRect(x + w * 0.32 + i * w * 0.07, y + h * 0.28, t, h * 0.04);
        }

        // Belly detail
        ctx.fillStyle = c('#775577');
        ctx.fillRect(x + w * 0.3, y + h * 0.45, w * 0.4, h * 0.25);

        // Arms
        ctx.fillStyle = c('#995599');
        ctx.fillRect(x - w * 0.03, y + h * 0.35, w * 0.15, h * 0.35);
        ctx.fillRect(x + w * 0.88, y + h * 0.35, w * 0.15, h * 0.35);

        // Fists
        ctx.fillStyle = c('#bb66bb');
        ctx.fillRect(x - w * 0.05, y + h * 0.33, w * 0.12, h * 0.15);
        ctx.fillRect(x + w * 0.93, y + h * 0.33, w * 0.12, h * 0.15);

        // Legs
        ctx.fillStyle = c('#773377');
        ctx.fillRect(x + w * 0.18, y + h * 0.8, w * 0.25, h * 0.2);
        ctx.fillRect(x + w * 0.57, y + h * 0.8, w * 0.25, h * 0.2);

        // Hooves
        ctx.fillStyle = c('#554455');
        ctx.fillRect(x + w * 0.14, y + h * 0.93, w * 0.3, h * 0.08);
        ctx.fillRect(x + w * 0.56, y + h * 0.93, w * 0.3, h * 0.08);
    },

    drawCyberdemon(ctx, x, y, w, h, dark) {
        const c = (col) => this.darken(col, dark);
        // Legs (tall metallic)
        ctx.fillStyle = c('#666677');
        ctx.fillRect(x + w * 0.1, y + h * 0.72, w * 0.22, h * 0.28);
        ctx.fillRect(x + w * 0.68, y + h * 0.72, w * 0.22, h * 0.28);
        // Robotic knee joints
        ctx.fillStyle = c('#888899');
        ctx.fillRect(x + w * 0.08, y + h * 0.75, w * 0.26, h * 0.05);
        ctx.fillRect(x + w * 0.66, y + h * 0.75, w * 0.26, h * 0.05);
        // Feet (heavy metal)
        ctx.fillStyle = c('#555566');
        ctx.fillRect(x + w * 0.05, y + h * 0.92, w * 0.35, h * 0.1);
        ctx.fillRect(x + w * 0.6, y + h * 0.92, w * 0.35, h * 0.1);

        // Torso (metallic barrel chest)
        ctx.fillStyle = c('#555566');
        ctx.fillRect(x + w * 0.02, y + h * 0.3, w * 0.96, h * 0.45);
        // Chest plate
        ctx.fillStyle = c('#777788');
        ctx.fillRect(x + w * 0.12, y + h * 0.33, w * 0.76, h * 0.35);
        // Chest details
        ctx.fillStyle = c('#444455');
        ctx.fillRect(x + w * 0.2, y + h * 0.38, w * 0.6, h * 0.05);
        ctx.fillRect(x + w * 0.2, y + h * 0.45, w * 0.6, h * 0.05);
        ctx.fillRect(x + w * 0.2, y + h * 0.52, w * 0.6, h * 0.05);
        // Glowing chest core
        ctx.fillStyle = c('#ff6600');
        ctx.fillRect(x + w * 0.35, y + h * 0.38, w * 0.3, h * 0.2);
        ctx.fillStyle = c('#ffaa00');
        ctx.fillRect(x + w * 0.38, y + h * 0.4, w * 0.24, h * 0.16);

        // Arm cannon (right arm)
        ctx.fillStyle = c('#666677');
        ctx.fillRect(x + w * 0.78, y + h * 0.35, w * 0.25, h * 0.2);
        ctx.fillRect(x + w * 0.82, y + h * 0.3, w * 0.18, h * 0.12);
        // Cannon barrel
        ctx.fillStyle = c('#888899');
        ctx.fillRect(x + w * 0.85, y + h * 0.38, w * 0.2, h * 0.1);
        // Cannon glow
        ctx.fillStyle = c('#ff4400');
        ctx.fillRect(x + w * 0.95, y + h * 0.38, w * 0.08, h * 0.1);
        ctx.fillStyle = c('#ffaa22');
        ctx.fillRect(x + w * 0.97, y + h * 0.4, w * 0.04, h * 0.06);

        // Left arm (claw)
        ctx.fillStyle = c('#666677');
        ctx.fillRect(x - w * 0.05, y + h * 0.35, w * 0.15, h * 0.25);
        ctx.fillStyle = c('#555566');
        ctx.fillRect(x - w * 0.08, y + h * 0.35, w * 0.12, h * 0.1);
        ctx.fillRect(x - w * 0.08, y + h * 0.42, w * 0.12, h * 0.08);
        ctx.fillRect(x - w * 0.08, y + h * 0.48, w * 0.12, h * 0.06);

        // Head (helmet)
        ctx.fillStyle = c('#444455');
        ctx.fillRect(x + w * 0.15, y + h * 0.02, w * 0.7, h * 0.3);
        ctx.fillStyle = c('#555566');
        ctx.fillRect(x + w * 0.18, y + h * 0.04, w * 0.64, h * 0.25);
        // Helmet visor
        ctx.fillStyle = c('#333344');
        ctx.fillRect(x + w * 0.28, y + h * 0.1, w * 0.44, h * 0.12);

        // Single glowing red eye
        const eyeS = Math.max(3, w * 0.16);
        ctx.fillStyle = c('#ff0000');
        ctx.fillRect(x + w * 0.42, y + h * 0.08, eyeS, eyeS * 0.7);
        ctx.fillStyle = c('#ff4444');
        ctx.fillRect(x + w * 0.44, y + h * 0.09, eyeS - 2, eyeS * 0.7 - 2);
        ctx.fillStyle = c('#ff8888');
        ctx.fillRect(x + w * 0.46, y + h * 0.1, Math.max(1, eyeS - 6), Math.max(1, eyeS * 0.7 - 6));

        // Horns (mechanical)
        ctx.fillStyle = c('#555566');
        ctx.beginPath();
        ctx.moveTo(x + w * 0.15, y + h * 0.08);
        ctx.lineTo(x + w * 0.1, y - h * 0.06);
        ctx.lineTo(x + w * 0.25, y + h * 0.02);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x + w * 0.85, y + h * 0.08);
        ctx.lineTo(x + w * 0.9, y - h * 0.06);
        ctx.lineTo(x + w * 0.75, y + h * 0.02);
        ctx.fill();
        // Antenna
        ctx.fillStyle = c('#888899');
        ctx.fillRect(x + w * 0.48, y - h * 0.02, w * 0.04, h * 0.08);

        // Mouth grill
        ctx.fillStyle = c('#333344');
        ctx.fillRect(x + w * 0.3, y + h * 0.2, w * 0.4, h * 0.08);
        ctx.fillStyle = c('#666677');
        const g = Math.max(1, w * 0.04);
        for (let i = 0; i < 4; i++) {
            ctx.fillRect(x + w * 0.32 + i * w * 0.1, y + h * 0.2, g, h * 0.08);
        }
    },

    drawCacodemon(ctx, x, y, w, h, dark) {
        const c = (col) => this.darken(col, dark);
        // Round body
        ctx.fillStyle = c('#cc4444');
        ctx.beginPath();
        ctx.ellipse(x + w * 0.5, y + h * 0.45, w * 0.45, h * 0.4, 0, 0, Math.PI * 2);
        ctx.fill();
        // Darker belly
        ctx.fillStyle = c('#aa3333');
        ctx.beginPath();
        ctx.ellipse(x + w * 0.5, y + h * 0.5, w * 0.3, h * 0.25, 0, 0, Math.PI * 2);
        ctx.fill();
        // Big single eye
        const eyeS = Math.max(4, w * 0.2);
        ctx.fillStyle = c('#ffff00');
        ctx.beginPath();
        ctx.ellipse(x + w * 0.5, y + h * 0.35, eyeS * 0.5, eyeS, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = c('#884400');
        ctx.beginPath();
        ctx.ellipse(x + w * 0.5, y + h * 0.35, eyeS * 0.25, eyeS * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        // Pupil
        ctx.fillStyle = c('#220000');
        ctx.beginPath();
        ctx.ellipse(x + w * 0.5, y + h * 0.35, eyeS * 0.1, eyeS * 0.25, 0, 0, Math.PI * 2);
        ctx.fill();
        // Wide mouth with teeth
        ctx.fillStyle = c('#662222');
        ctx.fillRect(x + w * 0.2, y + h * 0.5, w * 0.6, h * 0.15);
        ctx.fillStyle = c('#ffffff');
        const t = Math.max(1, w * 0.04);
        for (let i = 0; i < 6; i++) {
            ctx.fillRect(x + w * 0.22 + i * w * 0.1, y + h * 0.5, t, h * 0.06);
            ctx.fillRect(x + w * 0.22 + i * w * 0.1, y + h * 0.59, t, h * 0.06);
        }
        // Small horns
        ctx.fillStyle = c('#884444');
        ctx.beginPath();
        ctx.moveTo(x + w * 0.2, y + h * 0.12);
        ctx.lineTo(x + w * 0.15, y - h * 0.04);
        ctx.lineTo(x + w * 0.3, y + h * 0.1);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x + w * 0.8, y + h * 0.12);
        ctx.lineTo(x + w * 0.85, y - h * 0.04);
        ctx.lineTo(x + w * 0.7, y + h * 0.1);
        ctx.fill();
    },

    drawLostSoul(ctx, x, y, w, h, dark) {
        const c = (col) => this.darken(col, dark);
        // Skull head (floating)
        ctx.fillStyle = c('#8899bb');
        ctx.fillRect(x + w * 0.15, y + h * 0.1, w * 0.7, h * 0.6);
        // Jaw
        ctx.fillStyle = c('#667799');
        ctx.fillRect(x + w * 0.2, y + h * 0.5, w * 0.6, h * 0.25);
        // Eyes - bright blue flame
        const eyeS = Math.max(2, w * 0.12);
        ctx.fillStyle = c('#4488ff');
        ctx.fillRect(x + w * 0.2, y + h * 0.2, eyeS, eyeS);
        ctx.fillRect(x + w * 0.65, y + h * 0.2, eyeS, eyeS);
        ctx.fillStyle = c('#88ccff');
        ctx.fillRect(x + w * 0.2 + 1, y + h * 0.2 + 1, Math.max(1, eyeS - 2), Math.max(1, eyeS - 2));
        ctx.fillRect(x + w * 0.65 + 1, y + h * 0.2 + 1, Math.max(1, eyeS - 2), Math.max(1, eyeS - 2));
        // Mouth - open scream
        ctx.fillStyle = c('#334466');
        ctx.fillRect(x + w * 0.3, y + h * 0.5, w * 0.4, h * 0.12);
        // Teeth
        ctx.fillStyle = c('#aabbcc');
        const t2 = Math.max(1, w * 0.03);
        for (let i = 0; i < 4; i++) {
            ctx.fillRect(x + w * 0.32 + i * w * 0.1, y + h * 0.5, t2, h * 0.05);
            ctx.fillRect(x + w * 0.32 + i * w * 0.1, y + h * 0.57, t2, h * 0.05);
        }
        // Blue flame aura (top)
        ctx.fillStyle = c('#3366cc');
        ctx.beginPath();
        ctx.moveTo(x + w * 0.2, y + h * 0.1);
        ctx.lineTo(x + w * 0.5, y - h * 0.05);
        ctx.lineTo(x + w * 0.8, y + h * 0.1);
        ctx.fill();
        ctx.fillStyle = c('#5599ff');
        ctx.beginPath();
        ctx.moveTo(x + w * 0.3, y + h * 0.1);
        ctx.lineTo(x + w * 0.5, y + h * 0.02);
        ctx.lineTo(x + w * 0.7, y + h * 0.1);
        ctx.fill();
    },

    drawMancubus(ctx, x, y, w, h, dark) {
        const c = (col) => this.darken(col, dark);
        // Wide fat body
        ctx.fillStyle = c('#885533');
        ctx.fillRect(x + w * 0.02, y + h * 0.35, w * 0.96, h * 0.5);
        // Belly
        ctx.fillStyle = c('#aa7755');
        ctx.fillRect(x + w * 0.1, y + h * 0.42, w * 0.8, h * 0.35);
        // Belly lines
        ctx.fillStyle = c('#774422');
        ctx.fillRect(x + w * 0.2, y + h * 0.48, w * 0.6, h * 0.03);
        ctx.fillRect(x + w * 0.2, y + h * 0.55, w * 0.6, h * 0.03);
        ctx.fillRect(x + w * 0.2, y + h * 0.62, w * 0.6, h * 0.03);
        // Head (small, set back)
        ctx.fillStyle = c('#996644');
        ctx.fillRect(x + w * 0.25, y + h * 0.1, w * 0.5, h * 0.28);
        // Small eyes
        const eyeS2 = Math.max(1, w * 0.06);
        ctx.fillStyle = c('#ffcc00');
        ctx.fillRect(x + w * 0.32, y + h * 0.15, eyeS2, eyeS2);
        ctx.fillRect(x + w * 0.6, y + h * 0.15, eyeS2, eyeS2);
        ctx.fillStyle = c('#330000');
        ctx.fillRect(x + w * 0.32, y + h * 0.15, Math.max(1, eyeS2 - 2), Math.max(1, eyeS2 - 2));
        ctx.fillRect(x + w * 0.6, y + h * 0.15, Math.max(1, eyeS2 - 2), Math.max(1, eyeS2 - 2));
        // Double chin
        ctx.fillStyle = c('#aa7755');
        ctx.fillRect(x + w * 0.3, y + h * 0.28, w * 0.4, h * 0.08);
        ctx.fillRect(x + w * 0.35, y + h * 0.32, w * 0.3, h * 0.06);
        // Arm cannons (both arms)
        ctx.fillStyle = c('#774422');
        ctx.fillRect(x - w * 0.08, y + h * 0.35, w * 0.18, h * 0.2);
        ctx.fillRect(x + w * 0.9, y + h * 0.35, w * 0.18, h * 0.2);
        // Cannon barrels
        ctx.fillStyle = c('#663311');
        ctx.fillRect(x - w * 0.15, y + h * 0.38, w * 0.15, h * 0.12);
        ctx.fillRect(x + w, y + h * 0.38, w * 0.15, h * 0.12);
        // Legs (wide)
        ctx.fillStyle = c('#774422');
        ctx.fillRect(x + w * 0.12, y + h * 0.75, w * 0.28, h * 0.25);
        ctx.fillRect(x + w * 0.6, y + h * 0.75, w * 0.28, h * 0.25);
        // Feet
        ctx.fillStyle = c('#663311');
        ctx.fillRect(x + w * 0.08, y + h * 0.92, w * 0.35, h * 0.1);
        ctx.fillRect(x + w * 0.57, y + h * 0.92, w * 0.35, h * 0.1);
    },

    renderProjectiles(gameState) {
        const { player, projectiles } = gameState;
        const ctx = this.ctx;

        for (const p of projectiles) {
            const dx = p.x - player.x;
            const dy = p.y - player.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const angle = Math.atan2(dy, dx) - player.angle;

            let spriteAngle = angle;
            while (spriteAngle > Math.PI) spriteAngle -= 2 * Math.PI;
            while (spriteAngle < -Math.PI) spriteAngle += 2 * Math.PI;

            if (Math.abs(spriteAngle) > this.halfFov + 0.1) continue;
            if (dist < 0.3) continue;

            const size = Math.max(3, Math.floor(20 / dist));
            const screenX = Math.floor(this.width / 2 + (spriteAngle / this.halfFov) * (this.width / 2) - size / 2);
            const screenY = Math.floor(this.height / 2 - size / 2);

            const midRay = Math.floor(((spriteAngle / this.halfFov) * (this.width / 2) + this.width / 2) / 2);
            const rayIndex = Math.max(0, Math.min(this.numRays - 1, midRay));
            if (dist > this.zbuffer[rayIndex] + 0.1) continue;

            const color = p.friendly ? '#ffff00' : '#ff6600';
            ctx.fillStyle = color;
            ctx.fillRect(screenX, screenY, size, size);
        }
    },

    darken(hex, factor) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        const nr = Math.floor(r * factor);
        const ng = Math.floor(g * factor);
        const nb = Math.floor(b * factor);
        return `rgb(${nr},${ng},${nb})`;
    }
};