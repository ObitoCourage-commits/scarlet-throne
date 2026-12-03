const Game = {
    state: 'loading',
    level: 0,
    player: null,
    map: null,
    enemies: [],
    projectiles: [],
    currentWeapon: 1,
    lastFireTime: 0,
    weaponBob: 0,
    weaponBobDir: 1,
    hudCtx: null,
    mouseDown: false,
    lastShotTime: 0,
    damageFlash: 0,
    invincibleTimer: 0,
    godMode: false,
    spawnTimer: 0,
    screenShake: 0,

    weapons: [
        { name: 'Fist', damage: 15, fireRate: 300, ammo: Infinity, speed: 0, spread: 0, range: 1.5, pellets: 1, baseAmmo: Infinity },
        { name: 'Pistol', damage: 10, fireRate: 250, ammo: 50, speed: 8, spread: 0.03, range: 20, pellets: 1, baseAmmo: 50 },
        { name: 'Shotgun', damage: 18, fireRate: 700, ammo: 24, speed: 10, spread: 0.12, range: 15, pellets: 5, baseAmmo: 24 },
        { name: 'Chaingun', damage: 5, fireRate: 80, ammo: 120, speed: 12, spread: 0.06, range: 22, pellets: 1, baseAmmo: 120 },
    ],

    levels: [],

    generateLevels() {
        this.levels = [
            this.makeLevel1(),
            this.makeLevel2(),
            this.makeLevel3(),
            this.makeLevel4(),
            this.makeLevel5(),
        ];
    },

    makeMap(w, h, fill) {
        return { width: w, height: h, grid: Array.from({ length: h }, () => Array(w).fill(fill || 0)) };
    },

    carveRect(map, x1, y1, x2, y2) {
        for (let y = y1; y <= y2; y++)
            for (let x = x1; x <= x2; x++)
                if (y >= 0 && y < map.height && x >= 0 && x < map.width)
                    map.grid[y][x] = 0;
    },

    wallBorder(map, v) {
        for (let y = 0; y < map.height; y++)
            for (let x = 0; x < map.width; x++)
                if (y === 0 || y === map.height - 1 || x === 0 || x === map.width - 1)
                    map.grid[y][x] = v || 1;
    },

    makeLevel1() {
        const data = [
            'WWWWWWWWWWWWWW',
            'W............W',
            'W............W',
            'W...WWWW.....W',
            'W...W........W',
            'W...W........W',
            'W...WWWW.....W',
            'W............W',
            'W............W',
            'W.....WWWWW..W',
            'W.....W......W',
            'W.....W......W',
            'W.....WWWWW..W',
            'W............W',
            'WWWWWWWWWWWWWW',
        ];
        return this.dataToLevel(data, { x: 1.5, y: 1.5 }, [
            { x: 5, y: 4, type: 0 },
            { x: 10, y: 4, type: 0 },
            { x: 7, y: 11, type: 1 },
        ]);
    },

    makeLevel2() {
        const data = [
            'WWWWWWWWWWWWWWWWWW',
            'W........W.......W',
            'W........W.......W',
            'W........W.......W',
            'W........W.......W',
            'W........W.......W',
            'W........W.......W',
            'W........W.......W',
            'W........W.......W',
            'W................W',
            'W................W',
            'W........W.......W',
            'W........W.......W',
            'W........W.......W',
            'W........W.......W',
            'W........W.......W',
            'W........W.......W',
            'W........W.......W',
            'WWWWWWWWWWWWWWWWWW',
        ];
        return this.dataToLevel(data, { x: 1.5, y: 1.5 }, [
            { x: 4, y: 4, type: 1 },
            { x: 12, y: 4, type: 0 },
            { x: 4, y: 14, type: 2 },
            { x: 12, y: 14, type: 0 },
            { x: 6, y: 6, type: 1 },
            { x: 10, y: 6, type: 5 },
        ]);
    },

    makeLevel3() {
        const data = [
            'WWWWWWWWWWWWWWWWWWWWWW',
            'W....W..........W...W',
            'W....W..........W...W',
            'W....W..........W...W',
            'W....W..........W...W',
            'W....W..........W...W',
            'W...................W',
            'W...................W',
            'W....W..........W...W',
            'W....W..........W...W',
            'W....W..........W...W',
            'W....W..........W...W',
            'W....W..........W...W',
            'W...................W',
            'W...................W',
            'W....W..........W...W',
            'W....W..........W...W',
            'W....W..........W...W',
            'W....W..........W...W',
            'W....W..........W...W',
            'W...................W',
            'WWWWWWWWWWWWWWWWWWWWWW',
        ];
        return this.dataToLevel(data, { x: 1.5, y: 1.5 }, [
            { x: 3, y: 3, type: 0 },
            { x: 12, y: 3, type: 1 },
            { x: 3, y: 12, type: 6 },
            { x: 14, y: 12, type: 3 },
            { x: 8, y: 7, type: 0 },
            { x: 8, y: 18, type: 1 },
            { x: 18, y: 8, type: 2 },
            { x: 12, y: 18, type: 6 },
        ]);
    },

    makeLevel4() {
        const data = [
            'WWWWWWWWWWWWWWWWWWWWWWWW',
            'W....W..........W.....W',
            'W....W..........W.....W',
            'W....W..........W.....W',
            'W....W..........W.....W',
            'W......................W',
            'W......................W',
            'W....W..........W.....W',
            'W....W..........W.....W',
            'W....WW....WW...W.....W',
            'W......................W',
            'W......................W',
            'W....WW....WW...W.....W',
            'W....W..........W.....W',
            'W....W..........W.....W',
            'W......................W',
            'W......................W',
            'W....W..........W.....W',
            'W....W..........W.....W',
            'W....W..........W.....W',
            'W....W..........W.....W',
            'W......................W',
            'WWWWWWWWWWWWWWWWWWWWWWWW',
        ];
        return this.dataToLevel(data, { x: 1.5, y: 1.5 }, [
            { x: 3, y: 3, type: 5 },
            { x: 14, y: 3, type: 1 },
            { x: 3, y: 14, type: 2 },
            { x: 14, y: 14, type: 7 },
            { x: 6, y: 8, type: 0 },
            { x: 10, y: 14, type: 6 },
            { x: 14, y: 8, type: 1 },
            { x: 8, y: 6, type: 3 },
            { x: 18, y: 6, type: 2 },
            { x: 6, y: 16, type: 1 },
            { x: 18, y: 17, type: 0 },
            { x: 10, y: 18, type: 3 },
        ]);
    },

    makeLevel5() {
        const data = [
            'WWWWWWWWWWWWWWWWWWWWWWWWW',
            'W.......................W',
            'W.......................W',
            'W.......................W',
            'W....WWW.......WWW.....W',
            'W.......................W',
            'W.......................W',
            'W.......................W',
            'W....WWW.......WWW.....W',
            'W.......................W',
            'W.......................W',
            'W.......................W',
            'W....WWW.......WWW.....W',
            'W.......................W',
            'W.......................W',
            'W.......................W',
            'W.......................W',
            'W.......................W',
            'W.......................W',
            'WWWWWWWWWWWWWWWWWWWWWWWWW',
        ];
        return this.dataToLevel(data, { x: 1.5, y: 1.5 }, [
            { x: 12, y: 10, type: 4 },
        ]);
    },

    dataToLevel(data, spawn, enemyDefs) {
        const h = data.length;
        const w = data[0].length;
        const map = this.makeMap(w, h);
        for (let y = 0; y < h; y++)
            for (let x = 0; x < w; x++)
                map.grid[y][x] = data[y][x] === 'W' ? 1 : 0;
        return { map, spawn, enemies: enemyDefs };
    },

    enemyTypes: [
        { name: 'Zombie', hp: 30, speed: 1.0, fireRate: 1500, damage: 5, projectileSpeed: 3, color: '#ff4444', size: 0.6, aggroRange: 8 },
        { name: 'Imp', hp: 50, speed: 1.6, fireRate: 1000, damage: 8, projectileSpeed: 4, color: '#ff8800', size: 0.7, aggroRange: 10 },
        { name: 'Demon', hp: 80, speed: 2.8, fireRate: 600, damage: 12, projectileSpeed: 0, color: '#44ff44', size: 0.9, aggroRange: 12 },
        { name: 'Baron', hp: 150, speed: 1.2, fireRate: 1200, damage: 15, projectileSpeed: 3.5, color: '#ff44ff', size: 1.0, aggroRange: 14 },
        { name: 'Cyberdemon', hp: 1000, speed: 0.8, fireRate: 900, damage: 25, projectileSpeed: 6, color: '#ffaa00', size: 1.8, aggroRange: 20 },
        { name: 'Cacodemon', hp: 100, speed: 1.4, fireRate: 1200, damage: 12, projectileSpeed: 3.5, color: '#ff6666', size: 1.0, aggroRange: 10 },
        { name: 'Lost Soul', hp: 60, speed: 3.5, fireRate: 500, damage: 18, projectileSpeed: 0, color: '#88aaff', size: 0.7, aggroRange: 12 },
        { name: 'Mancubus', hp: 200, speed: 0.9, fireRate: 1500, damage: 10, projectileSpeed: 3, color: '#aa6633', size: 1.2, aggroRange: 14 },
    ],

    init() {
        const hudCanvas = document.getElementById('hud');
        hudCanvas.width = Engine.width;
        hudCanvas.height = Engine.height;
        this.hudCtx = hudCanvas.getContext('2d');
        this.generateLevels();
        this.loadLevel(0);
    },

    loadLevel(levelIndex) {
        this.level = levelIndex;
        const lvlData = this.levels[levelIndex];
        if (!lvlData) { this.state = 'win'; Audio.victoryFanfare(); return; }

        this.map = lvlData.map;
        this.player = {
            x: lvlData.spawn.x + 0.5,
            y: lvlData.spawn.y + 0.5,
            angle: 0,
            hp: 100,
            maxHp: 100,
        };

        const pt = this.enemyTypes;
        this.enemies = lvlData.enemies.map(e => {
            const type = pt[e.type % pt.length];
            return {
                x: e.x + 0.5,
                y: e.y + 0.5,
                type: e.type,
                hp: type.hp,
                maxHp: type.hp,
                size: type.size,
                dead: false,
                deathTimer: 0,
                lastFire: 0,
                state: 'idle',
                moveTimer: 0,
                angle: Math.random() * Math.PI * 2,
            };
        });

        this.projectiles = [];
        this.currentWeapon = 1;
        this.weapons.forEach((w, i) => {
            if (i > 0) w.ammo = w.baseAmmo;
        });
        this.damageFlash = 0;
        this.lastShotTime = 0;
        this.mouseDown = false;
        this.state = 'playing';
        Audio.startMusic(this.level);
        this.spawnTimer = 0;
        // Level 5: spawn initial wave
        if (this.level === 4) this._spawnWave(5);
        document.getElementById('death-screen').style.display = 'none';
        document.getElementById('win-screen').style.display = 'none';
    },

    update(dt) {
        if (this.state !== 'playing') return;
        dt = Math.min(dt, 0.05);
        this.updatePlayer(dt);
        this.updateEnemyAI(dt);
        this.updateProjectiles(dt);
        this.checkEnemyHits();
        this.updateSpawns(dt);
        this.animateWeapon(dt);
        if (this.damageFlash > 0) this.damageFlash -= dt * 4;
        if (this.invincibleTimer > 0) this.invincibleTimer -= dt;
        if (this.screenShake > 0) this.screenShake = Math.max(0, this.screenShake - dt * 2);
        for (const e of this.enemies) if (e.deathTimer > 0) e.deathTimer -= dt;
        this.checkLevelComplete();
    },

    animateWeapon(dt) {
        if (this.mouseDown && this.canFire()) {
            this.weaponBob += dt * 12;
            this.weaponBobDir = 1;
        } else {
            this.weaponBob *= 0.85;
            if (this.weaponBob < 0.01) this.weaponBob = 0;
        }
    },

    updatePlayer(dt) {
        const p = this.player;
        const keys = Input.keys;
        const speed = 3.0 * dt;
        const rotSpeed = 2.5 * dt;

        // Rotation (arrow keys or mouse)
        if (keys['ArrowLeft']) p.angle -= rotSpeed;
        if (keys['ArrowRight']) p.angle += rotSpeed;

        let mx = 0, my = 0;
        // Forward/back
        if (keys['w'] || keys['ArrowUp']) { mx += Math.cos(p.angle); my += Math.sin(p.angle); }
        if (keys['s'] || keys['ArrowDown']) { mx -= Math.cos(p.angle); my -= Math.sin(p.angle); }
        // Strafe
        if (keys['a']) { mx += Math.cos(p.angle - Math.PI / 2); my += Math.sin(p.angle - Math.PI / 2); }
        if (keys['d']) { mx += Math.cos(p.angle + Math.PI / 2); my += Math.sin(p.angle + Math.PI / 2); }

        const len = Math.sqrt(mx * mx + my * my);
        if (len > 0) {
            mx = (mx / len) * speed;
            my = (my / len) * speed;
        }

        const margin = 0.25;
        const nx = p.x + mx;
        const ny = p.y + my;

        if (this.isWalkable(nx, p.y)) p.x = nx;
        if (this.isWalkable(p.x, ny)) p.y = ny;

        if (Input.mouseMoved) {
            p.angle += Input.mouseDX * 0.005;
            Input.mouseMoved = false;
            Input.mouseDX = 0;
        }

        if (p.hp <= 0) {
            p.hp = 0;
            this.state = 'dead';
            Audio.stopMusic();
            Audio.playerDeath();
        }
    },

    isWalkable(x, y) {
        const gx = Math.floor(x);
        const gy = Math.floor(y);
        if (gx < 0 || gx >= this.map.width || gy < 0 || gy >= this.map.height) return false;
        return this.map.grid[gy][gx] === 0;
    },

    canFire() {
        const w = this.weapons[this.currentWeapon];
        const now = performance.now();
        return now - this.lastShotTime >= w.fireRate;
    },

    fire() {
        if (this.state !== 'playing') return;
        if (!this.canFire()) return;

        const w = this.weapons[this.currentWeapon];
        if (w.ammo < 1 && w.ammo !== Infinity) return;

        if (w.ammo !== Infinity) w.ammo--;
        this.lastShotTime = performance.now();
        this.weaponBob = 1;

        const soundMap = ['fist', 'pistol', 'shotgun', 'chaingun'];
        Audio[soundMap[this.currentWeapon]]();

        const p = this.player;

        if (this.currentWeapon === 0) {
            const range = w.range;
            const tx = p.x + Math.cos(p.angle) * range;
            const ty = p.y + Math.sin(p.angle) * range;

            for (const e of this.enemies) {
                if (e.dead) continue;
                const dx = e.x - p.x;
                const dy = e.y - p.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < range + 0.5) {
                    const angleToEnemy = Math.atan2(dy, dx);
                    let angleDiff = angleToEnemy - p.angle;
                    while (angleDiff > Math.PI) angleDiff -= 2 * Math.PI;
                    while (angleDiff < -Math.PI) angleDiff += 2 * Math.PI;
                    if (Math.abs(angleDiff) < 0.5) {
                        this.damageEnemy(e, w.damage);
                        return;
                    }
                }
            }
            return;
        }

        for (let pellet = 0; pellet < w.pellets; pellet++) {
            const spreadAngle = p.angle + (Math.random() - 0.5) * w.spread * 2;

            this.projectiles.push({
                x: p.x,
                y: p.y,
                angle: spreadAngle,
                speed: w.speed,
                damage: w.damage,
                friendly: true,
                life: 2.0,
                range: w.range,
            });
        }
    },

    damageEnemy(enemy, damage) {
        enemy.hp -= damage;
        if (enemy.hp <= 0) {
            enemy.hp = 0;
            enemy.dead = true;
            if (enemy.type === 4) {
                enemy.deathTimer = 2.0;
                this.screenShake = 1.0;
                Audio.cyberdemonDeath();
                for (const e of this.enemies) {
                    if (e !== enemy && e.spawned && !e.dead) {
                        e.hp = 0;
                        e.dead = true;
                        e.deathTimer = 0.3;
                    }
                }
            } else {
                enemy.deathTimer = 0.6;
                Audio.enemyDie();
            }
        } else {
            Audio.enemyHurt();
        }
    },

    checkEnemyHits() {
        const p = this.player;
        for (const e of this.enemies) {
            if (e.dead) continue;
            const dx = e.x - p.x;
            const dy = e.y - p.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 0.5 && e.state === 'charging') {
                const dmg = this.enemyTypes[e.type].damage * 0.3;
                if (!this.godMode && this.invincibleTimer <= 0) {
                    p.hp -= dmg;
                    this.invincibleTimer = 0.5;
                    // Knockback away from enemy
                    p.x -= dx / dist * 0.3;
                    p.y -= dy / dist * 0.3;
                }
                this.damageFlash = 1;
            }
        }
    },

    updateSpawns(dt) {
        if (this.level !== 4) return;
        const boss = this.enemies.find(e => e.type === 4 && !e.dead);
        if (!boss) return;
        this.spawnTimer += dt;
        if (this.spawnTimer < 12) return;
        this.spawnTimer = 0;
        this._spawnWave(2 + Math.floor(Math.random() * 3));
    },

    _spawnWave(count) {
        for (let i = 0; i < count; i++) {
            const typeIdx = Math.random() < 0.5 ? 0 : 1;
            const type = this.enemyTypes[typeIdx];
            for (let tries = 0; tries < 50; tries++) {
                const sx = 1 + Math.random() * (this.map.width - 2);
                const sy = 1 + Math.random() * (this.map.height - 2);
                const dx = sx - this.player.x;
                const dy = sy - this.player.y;
                if (this.isWalkable(sx, sy) && Math.sqrt(dx * dx + dy * dy) > 5) {
                    this.enemies.push({
                        x: sx, y: sy, type: typeIdx,
                        hp: type.hp, maxHp: type.hp,
                        size: type.size,
                        dead: false, deathTimer: 0, lastFire: 0,
                        state: 'idle', moveTimer: 0,
                        angle: Math.random() * Math.PI * 2,
                        spawned: true,
                    });
                    break;
                }
            }
        }
    },

    updateEnemyAI(dt) {
        const p = this.player;
        const now = performance.now();

        for (const e of this.enemies) {
            if (e.dead) continue;
            const type = this.enemyTypes[e.type];
            const dx = p.x - e.x;
            const dy = p.y - e.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < type.aggroRange) {
                const angleToPlayer = Math.atan2(dy, dx);
                e.angle = angleToPlayer;

                if (type.projectileSpeed > 0) {
                    // Ranged enemy
                    if (dist > 1.5) {
                        const moveSpeed = type.speed * dt;
                        const mx = Math.cos(angleToPlayer) * moveSpeed;
                        const my = Math.sin(angleToPlayer) * moveSpeed;
                        if (this.isWalkable(e.x + mx, e.y)) e.x += mx;
                        if (this.isWalkable(e.x, e.y + my)) e.y += my;
                    }

                    if (now - e.lastFire > type.fireRate && dist < 12) {
                        e.lastFire = now;
                        Audio.enemyFire();
                        const shots = e.type === 7 ? 3 : 1;
                        const spread = e.type === 7 ? 0.25 : 0.1;
                        for (let s = 0; s < shots; s++) {
                            this.projectiles.push({
                                x: e.x,
                                y: e.y,
                                angle: angleToPlayer + (Math.random() - 0.5) * spread,
                                speed: type.projectileSpeed,
                                damage: type.damage,
                                friendly: false,
                                life: 3.0,
                                range: 15,
                            });
                        }
                    }
                } else {
                    // Melee enemy (Demon) - charge
                    e.state = 'charging';
                    const moveSpeed = type.speed * dt;
                    const mx = Math.cos(angleToPlayer) * moveSpeed;
                    const my = Math.sin(angleToPlayer) * moveSpeed;
                    if (this.isWalkable(e.x + mx, e.y)) e.x += mx;
                    if (this.isWalkable(e.x, e.y + my)) e.y += my;

                    if (dist < 0.6 && now - e.lastFire > type.fireRate) {
                        e.lastFire = now;
                        if (!this.godMode && this.invincibleTimer <= 0) {
                            p.hp -= type.damage;
                            this.invincibleTimer = 0.5;
                            // Knockback away from enemy
                            const kx = p.x - e.x;
                            const ky = p.y - e.y;
                            const kd = Math.sqrt(kx * kx + ky * ky);
                            if (kd > 0.01) {
                                p.x += kx / kd * 0.4;
                                p.y += ky / kd * 0.4;
                            }
                        }
                        this.damageFlash = 1;
                        Audio.playerHit();
                    }
                }
            } else {
                e.state = 'idle';
            }
        }
    },

    updateProjectiles(dt) {
        const p = this.player;
        const toRemove = [];

        for (let i = 0; i < this.projectiles.length; i++) {
            const proj = this.projectiles[i];
            proj.x += Math.cos(proj.angle) * proj.speed * dt;
            proj.y += Math.sin(proj.angle) * proj.speed * dt;
            proj.life -= dt;

            const gx = Math.floor(proj.x);
            const gy = Math.floor(proj.y);

            if (proj.life <= 0 || proj.x < 0 || proj.x > this.map.width || proj.y < 0 || proj.y > this.map.height) {
                toRemove.push(i);
                continue;
            }

            if (gx >= 0 && gx < this.map.width && gy >= 0 && gy < this.map.height && this.map.grid[gy][gx] > 0) {
                toRemove.push(i);
                continue;
            }

            if (proj.friendly) {
                for (const e of this.enemies) {
                    if (e.dead) continue;
                    const dx = e.x - proj.x;
                    const dy = e.y - proj.y;
                    if (Math.sqrt(dx * dx + dy * dy) < 0.4) {
                        this.damageEnemy(e, proj.damage);
                        toRemove.push(i);
                        break;
                    }
                }
            } else {
                const dx = p.x - proj.x;
                const dy = p.y - proj.y;
                if (Math.sqrt(dx * dx + dy * dy) < 0.4) {
                    if (!this.godMode && this.invincibleTimer <= 0) {
                        p.hp -= proj.damage;
                        this.invincibleTimer = 0.3;
                    }
                    this.damageFlash = 1;
                    Audio.playerHit();
                    toRemove.push(i);
                }
            }
        }

        for (let i = toRemove.length - 1; i >= 0; i--) {
            this.projectiles.splice(toRemove[i], 1);
        }
    },

    checkLevelComplete() {
        const alive = this.enemies.filter(e => !e.dead && !e.spawned).length;
        const hasAnyOriginal = this.enemies.some(e => !e.spawned);
        const cyberdemonDying = this.enemies.some(e => e.type === 4 && e.dead && e.deathTimer > 0);
        if (alive === 0 && hasAnyOriginal && !cyberdemonDying) {
            this.state = 'levelComplete';
            Audio.levelComplete();
            setTimeout(() => {
                if (this.state === 'levelComplete') {
                    if (this.level + 1 < this.levels.length) {
                        this.loadLevel(this.level + 1);
                    } else {
                        this.state = 'win';
                        Audio.stopMusic();
                        Audio.victoryFanfare();
                    }
                }
            }, 1000);
        }
    },

    renderHUD() {
        const ctx = this.hudCtx;
        const w = Engine.width;
        const h = Engine.height;
        ctx.clearRect(0, 0, w, h);

        if (this.state === 'dead' || this.state === 'win') return;

        // Damage flash overlay
        if (this.damageFlash > 0) {
            ctx.fillStyle = `rgba(255,0,0,${this.damageFlash * 0.3})`;
            ctx.fillRect(0, 0, w, h);
        }

        // Crosshair
        ctx.strokeStyle = 'rgba(255,255,255,0.6)';
        ctx.lineWidth = 2;
        const cx = w / 2, cy = h / 2;
        ctx.beginPath();
        ctx.moveTo(cx - 10, cy); ctx.lineTo(cx + 10, cy);
        ctx.moveTo(cx, cy - 10); ctx.lineTo(cx, cy + 10);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(0,0,0,0.4)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx - 12, cy); ctx.lineTo(cx + 12, cy);
        ctx.moveTo(cx, cy - 12); ctx.lineTo(cx, cy + 12);
        ctx.stroke();

        // Health bar (bottom left)
        const barW = 200, barH = 24;
        const barX = 20, barY = h - 60;
        const hp = this.player.hp;
        const maxHp = this.player.maxHp;
        const hpRatio = Math.max(0, hp / maxHp);

        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillRect(barX - 2, barY - 2, barW + 4, barH + 4);

        ctx.fillStyle = '#333';
        ctx.fillRect(barX, barY, barW, barH);

        const hpColor = hpRatio > 0.5 ? '#00ff00' : hpRatio > 0.25 ? '#ffcc00' : '#ff0000';
        ctx.fillStyle = hpColor;
        ctx.fillRect(barX + 2, barY + 2, (barW - 4) * hpRatio, barH - 4);

        ctx.fillStyle = '#fff';
        ctx.font = 'bold 14px "Courier New", monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`HP: ${Math.ceil(hp)}/${maxHp}`, barX + 8, barY + 17);

        // Ammo display (bottom right)
        const wData = this.weapons[this.currentWeapon];
        const ammoStr = wData.ammo === Infinity ? 'INF' : String(wData.ammo);
        ctx.textAlign = 'right';
        ctx.font = 'bold 20px "Courier New", monospace';
        ctx.fillStyle = '#ffcc00';
        ctx.fillText(`AMMO: ${ammoStr}`, w - 20, h - 40);

        // Weapon name
        ctx.font = '14px "Courier New", monospace';
        ctx.fillStyle = '#aaa';
        ctx.fillText(`WEAPON: ${wData.name}`, w - 20, h - 18);

        // Level info
        ctx.textAlign = 'left';
        ctx.font = '14px "Courier New", monospace';
        ctx.fillStyle = '#888';
        ctx.fillText(`LEVEL ${this.level + 1}`, 20, 30);

        // Enemy count (excludes spawned)
        const alive = this.enemies.filter(e => !e.dead && !e.spawned).length;
        const total = this.enemies.filter(e => !e.spawned).length;
        ctx.fillStyle = alive === 0 ? '#00ff00' : '#ff4444';
        ctx.fillText(`ENEMIES: ${alive}/${total}`, 20, 50);

        // God mode indicator
        if (this.godMode) {
            ctx.font = 'bold 14px "Courier New", monospace';
            ctx.fillStyle = '#ffaa00';
            ctx.fillText('GOD MODE', 20, 70);
        }

        // --- Weapon sprite on screen ---
        this.renderWeapon(ctx, w, h);

        // Weapon selector (bottom center)
        this.renderWeaponSelector(ctx, w, h);

        // Level transition
        if (this.state === 'levelComplete') {
            ctx.fillStyle = 'rgba(0,0,0,0.5)';
            ctx.fillRect(0, 0, w, h);
            ctx.fillStyle = '#ffcc00';
            ctx.textAlign = 'center';
            ctx.font = 'bold 48px "Courier New", monospace';
            ctx.fillText('LEVEL COMPLETE', w / 2, h / 2 - 20);
            ctx.font = '20px "Courier New", monospace';
            ctx.fillStyle = '#fff';
            ctx.fillText('Next level incoming...', w / 2, h / 2 + 30);
        }
    },

    renderWeapon(ctx, w, h) {
        const wobble = this.weaponBob;
        const bx = w - 220;
        const by = h - 220 + wobble * 8;

        ctx.save();

        switch (this.currentWeapon) {
            case 0: this.drawFist(ctx, bx, by); break;
            case 1: this.drawPistol(ctx, bx, by); break;
            case 2: this.drawShotgun(ctx, bx, by); break;
            case 3: this.drawChaingun(ctx, bx, by); break;
        }

        ctx.restore();
    },

    drawFist(ctx, x, y) {
        ctx.save();
        ctx.translate(x + 80, y + 80);

        // Arm
        ctx.fillStyle = '#c4956a';
        ctx.fillRect(-8, -20, 16, 80);

        // Fist clenched
        ctx.fillStyle = '#c4956a';
        ctx.beginPath();
        ctx.arc(0, 20, 18, 0, Math.PI * 2);
        ctx.fill();

        // Fingers
        ctx.fillStyle = '#b08050';
        for (let i = -2; i <= 2; i++) {
            ctx.fillRect(i * 6 - 3, 5, 6, 18);
        }

        // Impact effect
        if (this.weaponBob > 0.8) {
            ctx.strokeStyle = `rgba(255,255,200,${this.weaponBob * 0.5})`;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 10, 30 + this.weaponBob * 10, 0, Math.PI * 2);
            ctx.stroke();
        }

        ctx.restore();
    },

    drawPistol(ctx, x, y) {
        ctx.save();
        ctx.translate(x + 40, y + 120);

        // Barrel
        ctx.fillStyle = '#556';
        ctx.fillRect(0, -6, 120, 12);
        ctx.fillRect(0, -8, 100, 16);

        // Muzzle
        ctx.fillStyle = '#445';
        ctx.fillRect(90, -10, 10, 20);

        // Grip
        ctx.fillStyle = '#6b4226';
        ctx.fillRect(-10, 10, 24, 40);
        ctx.fillRect(-6, 12, 16, 36);

        // Trigger guard
        ctx.fillStyle = '#555';
        ctx.fillRect(-5, 6, 18, 20);
        ctx.fillStyle = '#333';
        ctx.fillRect(0, 10, 8, 14);

        // Slide details
        ctx.fillStyle = '#667';
        ctx.fillRect(40, -3, 30, 6);

        // Muzzle flash
        if (this.weaponBob > 0.7 && this.lastShotTime > performance.now() - 50) {
            ctx.fillStyle = `rgba(255,255,100,${this.weaponBob * 0.6})`;
            ctx.beginPath();
            ctx.arc(115, 0, 12 + Math.random() * 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = `rgba(255,200,50,${this.weaponBob * 0.4})`;
            ctx.beginPath();
            ctx.arc(120, 0, 20 + Math.random() * 8, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    },

    drawShotgun(ctx, x, y) {
        ctx.save();
        ctx.translate(x + 30, y + 130);

        // Double barrel
        ctx.fillStyle = '#445';
        ctx.fillRect(0, -12, 140, 8);
        ctx.fillRect(0, -4, 140, 8);

        // Barrel band
        ctx.fillStyle = '#333';
        ctx.fillRect(60, -14, 8, 28);

        // Fore-end
        ctx.fillStyle = '#6b4226';
        ctx.fillRect(40, -14, 30, 28);

        // Receiver
        ctx.fillStyle = '#556';
        ctx.fillRect(-15, -14, 40, 28);

        // Stock
        ctx.fillStyle = '#6b4226';
        ctx.fillRect(-50, -8, 36, 16);
        ctx.fillRect(-55, -10, 10, 20);

        // Trigger guard
        ctx.fillStyle = '#555';
        ctx.fillRect(-10, 6, 20, 16);
        ctx.fillStyle = '#333';
        ctx.fillRect(-4, 10, 8, 10);

        // Muzzle flash
        if (this.weaponBob > 0.7 && this.lastShotTime > performance.now() - 80) {
            ctx.fillStyle = `rgba(255,200,50,${this.weaponBob * 0.5})`;
            const spread = 30;
            ctx.beginPath();
            ctx.arc(150, -5 + Math.random() * 10, 15 + Math.random() * 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = `rgba(255,255,150,${this.weaponBob * 0.4})`;
            ctx.beginPath();
            ctx.arc(155, 0, 22 + Math.random() * 12, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    },

    drawChaingun(ctx, x, y) {
        ctx.save();
        ctx.translate(x + 20, y + 130);

        // Main body
        ctx.fillStyle = '#555';
        ctx.fillRect(0, -10, 140, 20);

        // Multiple barrels
        for (let i = -3; i <= 3; i++) {
            const barrelY = i * 4;
            ctx.fillStyle = '#667';
            ctx.fillRect(0, barrelY - 2, 140, 4);
            ctx.fillStyle = '#778';
            ctx.fillRect(0, barrelY - 1, 130, 2);
        }

        // Barrel shroud
        ctx.fillStyle = '#444';
        ctx.fillRect(80, -14, 60, 28);

        // Barrel band
        ctx.fillStyle = '#333';
        ctx.fillRect(65, -14, 10, 28);
        ctx.fillRect(95, -14, 8, 28);

        // Receiver
        ctx.fillStyle = '#556';
        ctx.fillRect(-15, -12, 40, 24);

        // Ammo belt
        ctx.fillStyle = '#aa8833';
        for (let i = 0; i < 8; i++) {
            ctx.fillRect(-12 - i * 8, 14, 6, 4);
        }

        // Grip
        ctx.fillStyle = '#6b4226';
        ctx.fillRect(-5, 12, 16, 30);

        // Trigger
        ctx.fillStyle = '#333';
        ctx.fillRect(-2, 10, 10, 8);

        // Spin animation when firing
        if (this.mouseDown) {
            const spin = performance.now() % 100 / 100;
            ctx.fillStyle = `rgba(255,200,50,${0.3 + Math.sin(spin * Math.PI * 2) * 0.2})`;
            ctx.fillRect(0, -14, 145, 28);
        }

        // Muzzle flash when bob is high
        if (this.weaponBob > 0.5) {
            ctx.fillStyle = `rgba(255,200,50,${this.weaponBob * 0.3})`;
            ctx.beginPath();
            const mx = 145;
            ctx.arc(mx, 0, 10 + Math.random() * 8, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    },

    renderWeaponSelector(ctx, w, h) {
        const selY = h - 100;
        const selX = w / 2 - 160;
        const boxW = 80;
        const boxH = 50;

        for (let i = 0; i < 4; i++) {
            const bx = selX + i * (boxW + 8);
            const selected = i === this.currentWeapon;
            const wData = this.weapons[i];

            ctx.fillStyle = selected ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.4)';
            ctx.fillRect(bx, selY, boxW, boxH);

            ctx.strokeStyle = selected ? '#ffcc00' : 'rgba(255,255,255,0.3)';
            ctx.lineWidth = selected ? 2 : 1;
            ctx.strokeRect(bx, selY, boxW, boxH);

            ctx.fillStyle = selected ? '#ffcc00' : '#aaa';
            ctx.textAlign = 'center';
            ctx.font = 'bold 11px "Courier New", monospace';
            ctx.fillText(wData.name, bx + boxW / 2, selY + 20);

            ctx.font = '10px "Courier New", monospace';
            ctx.fillStyle = '#888';
            const ammo = wData.ammo === Infinity ? 'INF' : wData.ammo;
            ctx.fillText(`[${i + 1}] ${ammo}`, bx + boxW / 2, selY + 38);
        }
    },
};