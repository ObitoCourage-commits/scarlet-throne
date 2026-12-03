const Input = {
    keys: {},
    mouseX: 0,
    mouseY: 0,
    mouseDX: 0,
    mouseMoved: false,
    pointerLocked: false,
    cheatBuf: [],

    init() {
        document.addEventListener('keydown', (e) => {
            const k = e.key.toLowerCase();
            this.keys[k] = true;
            // IDDQD cheat detection
            this.cheatBuf.push(k);
            if (this.cheatBuf.length > 5) this.cheatBuf.shift();
            if (this.cheatBuf.join('') === 'iddqd') {
                Game.godMode = !Game.godMode;
                this.cheatBuf = [];
            }
            if (e.key >= '1' && e.key <= '4') {
                Game.currentWeapon = parseInt(e.key) - 1;
            }
            if (e.key.toLowerCase() === 'r' && (Game.state === 'dead' || Game.state === 'win')) {
                Game.loadLevel(0);
            }
            if (e.key === ' ') {
                e.preventDefault();
                Game.fire();
            }
        });

        document.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
        });

        document.addEventListener('mousemove', (e) => {
            if (this.pointerLocked) {
                this.mouseDX += e.movementX;
                this.mouseMoved = true;
            }
        });

        document.addEventListener('mousedown', () => {
            Game.mouseDown = true;
            Game.fire();
        });

        document.addEventListener('mouseup', () => {
            Game.mouseDown = false;
        });

        document.addEventListener('pointerlockchange', () => {
            this.pointerLocked = document.pointerLockElement === Engine.screen;
        });

        Engine.screen.addEventListener('click', () => {
            Audio.resume();
            if (!this.pointerLocked) {
                Engine.screen.requestPointerLock();
            }
        });
    }
};

function gameLoop() {
    requestAnimationFrame(gameLoop);

    const now = performance.now();
    const dt = Game._lastTime ? (now - Game._lastTime) / 1000 : 0.016;
    Game._lastTime = now;

    if (Game.state === 'playing' || Game.state === 'levelComplete') {
        if (Game.state === 'playing') {
            if (Game.mouseDown) {
                Game.fire();
            }
            Game.update(dt);
        }
        Engine.render({
            player: Game.player,
            map: Game.map,
            enemies: Game.enemies,
            projectiles: Game.state === 'playing' ? Game.projectiles : [],
            sprites: [],
            shake: Game.screenShake,
        });
        Game.renderHUD();
    } else if (Game.state === 'dead') {
        Engine.render({
            player: Game.player,
            map: Game.map,
            enemies: Game.enemies,
            projectiles: [],
            sprites: [],
        });
        Game.renderHUD();
        document.getElementById('death-screen').style.display = 'flex';
        document.getElementById('win-screen').style.display = 'none';
    } else if (Game.state === 'win') {
        document.getElementById('win-screen').style.display = 'flex';
        document.getElementById('death-screen').style.display = 'none';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('game');
    Engine.init(canvas);
    Audio.init();
    Input.init();
    Game.init();

    setTimeout(() => {
        document.getElementById('loading').style.display = 'none';
        document.getElementById('game-wrapper').style.display = 'block';
        gameLoop();
    }, 1500);
});