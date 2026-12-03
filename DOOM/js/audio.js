const Audio = {
    ctx: null,
    masterGain: null,
    enabled: true,

    init() {
        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = 0.3;
            this.masterGain.connect(this.ctx.destination);
        } catch (e) {
            this.enabled = false;
        }
    },

    resume() {
        if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    },

    _noise(dur) {
        const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * dur, this.ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        return buf;
    },

    _play(buf, gainVal, playbackRate) {
        if (!this.enabled) return;
        const s = this.ctx.createBufferSource();
        s.buffer = buf;
        s.playbackRate.value = playbackRate || 1;
        const g = this.ctx.createGain();
        g.gain.value = gainVal || 1;
        s.connect(g);
        g.connect(this.masterGain);
        s.start();
    },

    pistol() {
        const buf = this._noise(0.08);
        const s = this.ctx.createBufferSource();
        s.buffer = buf;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(1, this.ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.08);
        const f = this.ctx.createBiquadFilter();
        f.type = 'highpass';
        f.frequency.value = 2000;
        s.connect(f);
        f.connect(g);
        g.connect(this.masterGain);
        s.start();
    },

    shotgun() {
        const buf = this._noise(0.15);
        const s = this.ctx.createBufferSource();
        s.buffer = buf;
        s.playbackRate.value = 0.8;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(1.2, this.ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.15);
        const f = this.ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = 3000;
        s.connect(f);
        f.connect(g);
        g.connect(this.masterGain);
        s.start();
    },

    chaingun() {
        const buf = this._noise(0.05);
        const s = this.ctx.createBufferSource();
        s.buffer = buf;
        s.playbackRate.value = 1.5;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.6, this.ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.05);
        const f = this.ctx.createBiquadFilter();
        f.type = 'highpass';
        f.frequency.value = 3000;
        s.connect(f);
        f.connect(g);
        g.connect(this.masterGain);
        s.start();
    },

    fist() {
        const buf = this._noise(0.06);
        const s = this.ctx.createBufferSource();
        s.buffer = buf;
        s.playbackRate.value = 0.5;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.8, this.ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.06);
        const f = this.ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = 500;
        s.connect(f);
        f.connect(g);
        g.connect(this.masterGain);
        s.start();
    },

    playerHit() {
        const buf = this._noise(0.1);
        const s = this.ctx.createBufferSource();
        s.buffer = buf;
        s.playbackRate.value = 0.3;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.5, this.ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);
        const f = this.ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = 300;
        s.connect(f);
        f.connect(g);
        g.connect(this.masterGain);
        s.start();
    },

    enemyHurt() {
        const buf = this._noise(0.08);
        const s = this.ctx.createBufferSource();
        s.buffer = buf;
        s.playbackRate.value = 0.4;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.4, this.ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.08);
        const f = this.ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = 800;
        s.connect(f);
        f.connect(g);
        g.connect(this.masterGain);
        s.start();
    },

    enemyDie() {
        const buf = this._noise(0.2);
        const s = this.ctx.createBufferSource();
        s.buffer = buf;
        s.playbackRate.value = 0.25;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.6, this.ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);
        const f = this.ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.setValueAtTime(600, this.ctx.currentTime);
        f.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.2);
        s.connect(f);
        f.connect(g);
        g.connect(this.masterGain);
        s.start();
    },

    enemyFire() {
        const buf = this._noise(0.1);
        const s = this.ctx.createBufferSource();
        s.buffer = buf;
        s.playbackRate.value = 0.6;
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.3, this.ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);
        const f = this.ctx.createBiquadFilter();
        f.type = 'bandpass';
        f.frequency.value = 1200;
        f.Q.value = 2;
        s.connect(f);
        f.connect(g);
        g.connect(this.masterGain);
        s.start();
    },

    levelComplete() {
        if (!this.enabled) return;
        const notes = [523, 659, 784, 1047];
        notes.forEach((freq, i) => {
            const osc = this.ctx.createOscillator();
            osc.type = 'square';
            osc.frequency.value = freq;
            const g = this.ctx.createGain();
            g.gain.setValueAtTime(0.15, this.ctx.currentTime + i * 0.15);
            g.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + i * 0.15 + 0.3);
            osc.connect(g);
            g.connect(this.masterGain);
            osc.start(this.ctx.currentTime + i * 0.15);
            osc.stop(this.ctx.currentTime + i * 0.15 + 0.3);
        });
    },

    playerDeath() {
        if (!this.enabled) return;
        const notes = [400, 300, 200, 100];
        notes.forEach((freq, i) => {
            const osc = this.ctx.createOscillator();
            osc.type = 'sawtooth';
            osc.frequency.value = freq;
            const g = this.ctx.createGain();
            g.gain.setValueAtTime(0.2, this.ctx.currentTime + i * 0.25);
            g.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + i * 0.25 + 0.4);
            osc.connect(g);
            g.connect(this.masterGain);
            osc.start(this.ctx.currentTime + i * 0.25);
            osc.stop(this.ctx.currentTime + i * 0.25 + 0.4);
        });
    },

    cyberdemonDeath() {
        if (!this.enabled) return;
        const t = this.ctx.currentTime;
        // Deep descending roar
        const osc = this.ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(200, t);
        osc.frequency.exponentialRampToValueAtTime(30, t + 0.8);
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.5, t);
        g.gain.exponentialRampToValueAtTime(0.01, t + 1.0);
        const f = this.ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.setValueAtTime(1000, t);
        f.frequency.exponentialRampToValueAtTime(100, t + 0.8);
        osc.connect(f);
        f.connect(g);
        g.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 1.0);

        // Explosion burst
        const buf = this._noise(0.4);
        const s = this.ctx.createBufferSource();
        s.buffer = buf;
        s.playbackRate.value = 0.5;
        const g2 = this.ctx.createGain();
        g2.gain.setValueAtTime(0.8, t + 0.5);
        g2.gain.exponentialRampToValueAtTime(0.01, t + 1.0);
        const f2 = this.ctx.createBiquadFilter();
        f2.type = 'lowpass';
        f2.frequency.setValueAtTime(3000, t + 0.5);
        f2.frequency.exponentialRampToValueAtTime(100, t + 1.0);
        s.connect(f2);
        f2.connect(g2);
        g2.connect(this.masterGain);
        s.start(t + 0.5);
        s.stop(t + 1.0);
    },

    victoryFanfare() {
        if (!this.enabled) return;
        const notes = [523, 659, 784, 1047, 784, 1047, 1319, 1568];
        notes.forEach((freq, i) => {
            const osc = this.ctx.createOscillator();
            osc.type = 'square';
            osc.frequency.value = freq;
            const g = this.ctx.createGain();
            g.gain.setValueAtTime(0.15, this.ctx.currentTime + i * 0.2);
            g.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + i * 0.2 + 0.4);
            const f = this.ctx.createBiquadFilter();
            f.type = 'lowpass';
            f.frequency.value = 4000;
            osc.connect(f);
            f.connect(g);
            g.connect(this.masterGain);
            osc.start(this.ctx.currentTime + i * 0.2);
            osc.stop(this.ctx.currentTime + i * 0.2 + 0.4);
        });
    },

    // --- Background music ---
    musicGain: null,
    musicNodes: [],
    musicPlaying: false,
    currentTrack: 0,

    tracks: [
        { // Level 1 - Dark Phrygian Gallop
            bpm: 155,
            riff: [
                ['E1','E2',8],['E1','E2',8],['E1','E2',8],['E1','E2',8],
                ['F1','F2',8],['F1','F2',8],['E1','E2',8],['E1','E2',8],
            ],
            lead: [
                'E4','E4','E4','E4','F4','F4','E4','D4',
                'C4','D4','E4','C4','E4','D4','C4','B3',
                'E4','E4','E4','E4','F4','F4','E4','D4',
                'C4','D4','E4','C4','E4','D4','C4','B3',
                'G4','G4','G4','G4','Ab4','Ab4','G4','F4',
                'Eb4','F4','G4','Eb4','F4','Eb4','D4','C4',
                'E4','E4','E4','F4','G4','F4','E4','D4',
                'C4','D4','E4','D4','C4','B3','C4','E4',
            ],
            leadType: 'triangle',
            leadFilter: 3000,
        },
        { // Level 2 - Doom Downtempo (130 BPM, D minor)
            bpm: 130,
            riff: [
                ['D1','D2',8],['D1','D2',8],['D1','D2',8],['D1','D2',8],
                ['C1','C2',8],['Bb1','Bb2',8],['D1','D2',8],['D1','D2',8],
            ],
            lead: [
                'D4','D4','D4','F4','D4','D4','D4','F4',
                'D4','C4','Bb3','C4','D4','F4','G4','A4',
                'Bb4','A4','G4','F4','D4','F4','G4','A4',
                'G4','F4','D4','C4','Bb3','C4','D4','D4',
                'Bb4','A4','G4','F4','G4','F4','D4','C4',
                'D4','F4','G4','A4','Bb4','A4','G4','F4',
                'D4','D4','D4','F4','D4','C4','Bb3','C4',
                'D4','F4','G4','A4','G4','F4','D4','D4',
            ],
            leadType: 'square',
            leadFilter: 2000,
        },
        { // Level 3 - Accelerated Aggression (170 BPM, chromatic)
            bpm: 170,
            riff: [
                ['E1','E2',8],['E1','E2',8],['G1','G2',8],['Gb1','Gb2',8],
                ['F1','F2',8],['E1','E2',8],['Ab1','Ab2',8],['E1','E2',8],
            ],
            lead: [
                'E4','G4','E4','G4','F4','Gb4','G4','Bb4',
                'E4','G4','F4','Gb4','G4','Bb4','A4','G4',
                'E4','G4','E4','G4','F4','Gb4','G4','Bb4',
                'A4','G4','F4','G4','E4','F4','G4','A4',
                'E4','G4','E4','G4','F4','Gb4','G4','Bb4',
                'E4','G4','F4','Gb4','G4','Bb4','A4','G4',
                'E4','G4','E4','G4','F4','Gb4','G4','Bb4',
                'E4','G4','F4','G4','E4','F4','E4','E4',
            ],
            leadType: 'sawtooth',
            leadFilter: 4000,
        },
        { // Level 4 - Epic Finale (152 BPM, heroic)
            bpm: 152,
            riff: [
                ['E1','E2',8],['E1','E2',8],['E1','E3',8],['E1','E3',8],
                ['C1','C2',8],['D1','D2',8],['E1','E3',8],['E1','E3',8],
            ],
            lead: [
                'E4','G4','B4','C5','D5','C5','B4','G4',
                'E4','G4','A4','B4','C5','D5','C5','B4',
                'E4','G4','B4','C5','D5','E5','D5','C5',
                'B4','C5','D5','E5','D5','C5','B4','G4',
                'E4','G4','E4','G4','B4','C5','D5','E5',
                'D5','C5','B4','G4','E4','G4','E4','G4',
                'A4','B4','C5','B4','A4','G4','A4','B4',
                'C5','B4','G4','E4','E4','E4','E4','E4',
            ],
            leadType: 'triangle',
            leadFilter: 3500,
        },
        { // Level 5 - Cyberdemon Boss (150 BPM, heavy industrial)
            bpm: 150,
            riff: [
                ['E1','E2',8],['E1','E2',8],['E1','E2',8],['E1','E2',8],
                ['Bb1','Bb2',8],['A1','A2',8],['E1','E2',8],['E1','E2',8],
            ],
            lead: [
                'E4','E4','Bb4','A4','E4','E4','Bb4','A4',
                'G4','G4','E4','G4','A4','Bb4','A4','G4',
                'E4','E4','Bb4','A4','E4','E4','Bb4','A4',
                'G4','G4','E4','G4','A4','Bb4','E4','E4',
                'C5','C5','Bb4','A4','G4','A4','Bb4','C5',
                'G4','A4','Bb4','C5','A4','G4','E4','E4',
                'E5','E5','D5','C5','Bb4','A4','G4','E4',
                'G4','A4','Bb4','C5','A4','G4','E4','E4',
            ],
            leadType: 'sawtooth',
            leadFilter: 2500,
        },
    ],

    startMusic(levelIndex) {
        if (!this.enabled) return;
        if (this.musicPlaying) this.stopMusic();
        this.musicPlaying = true;
        this.currentTrack = Math.min(levelIndex || 0, this.tracks.length - 1);

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 0.008;
        this.musicGain.connect(this.masterGain);

        this._playMusicLoop(this.ctx.currentTime);
    },

    stopMusic() {
        this.musicPlaying = false;
        for (const n of this.musicNodes) {
            try { n.stop(); } catch (e) {}
        }
        this.musicNodes = [];
    },

_playMusicLoop(startTime) {
        if (!this.musicPlaying) return;
        try {
        const t0 = startTime || this.ctx.currentTime;
        const track = this.tracks[this.currentTrack];

        const bpm = track.bpm;
        const beat = 60 / bpm;
        const bar = beat * 4;
        const loopLen = bar * 8 - beat * 0.5;

        // Heavy distortion
        const distortion = this.ctx.createWaveShaper();
        const k = 6;
        const samples = new Float32Array(256);
        for (let i = 0; i < 256; i++) {
            const x = (i / 128) - 1;
            samples[i] = ((1 + k) * x) / (1 + k * Math.abs(x));
        }
        distortion.curve = samples;

        const freq = (n) => {
            const map = { C1:32.7, Db1:34.6, D1:36.7, Eb1:38.9, E1:41.2, F1:43.7, Gb1:46.2, G1:49, Ab1:51.9, A1:55, Bb1:58.3, B1:61.7, C2:65.4, Db2:69.3, D2:73.4, Eb2:77.8, E2:82.4, F2:87.3, Gb2:92.5, G2:98, Ab2:103.8, A2:110, Bb2:116.5, B2:123.5, C3:130.8, Db3:138.6, D3:146.8, Eb3:155.6, E3:164.8, F3:174.6, Gb3:185, G3:196, Ab3:207.7, A3:220, Bb3:233.1, B3:246.9, C4:261.6, D4:293.7, Eb4:311.1, E4:329.6, F4:349.2, G4:392, A4:440, B4:493.9, C5:523.3 };
            return map[n] || 110;
        };

        // === RIFF ===
        let beatCursor = 0;
        for (const part of track.riff) {
            const fChug = freq(part[0]);
            const fOpen = freq(part[1]);

            for (let i = 0; i < part[2]; i++) {
                const t = t0 + (beatCursor + i * 0.5) * beat;

                const osc1 = this.ctx.createOscillator();
                osc1.type = 'sawtooth';
                osc1.frequency.value = fChug;
                const g1 = this.ctx.createGain();
                g1.gain.setValueAtTime(0.35, t);
                g1.gain.exponentialRampToValueAtTime(0.01, t + beat * 0.12);
                osc1.connect(distortion);
                distortion.connect(g1);
                g1.connect(this.musicGain);
                osc1.start(t);
                osc1.stop(t + beat * 0.15);
                this.musicNodes.push(osc1);

                if (i % 2 === 0) {
                    const osc2 = this.ctx.createOscillator();
                    osc2.type = 'sawtooth';
                    osc2.frequency.value = fOpen;
                    const g2 = this.ctx.createGain();
                    g2.gain.setValueAtTime(0.4, t);
                    g2.gain.setValueAtTime(0.25, t + beat * 0.08);
                    g2.gain.setValueAtTime(0.25, t + beat * 0.37);
                    g2.gain.exponentialRampToValueAtTime(0.01, t + beat * 0.4);
                    osc2.connect(distortion);
                    distortion.connect(g2);
                    g2.connect(this.musicGain);
                    osc2.start(t);
                    osc2.stop(t + beat * 0.4);
                    this.musicNodes.push(osc2);
                }
            }
            beatCursor += part[2] * 0.5;
        }

        // === MELODIC LEAD ===
        const leadGain = this.ctx.createGain();
        leadGain.gain.value = 0.09;
        leadGain.connect(this.musicGain);

        const delay2 = this.ctx.createDelay(0.5);
        delay2.delayTime.value = 0.18;
        const delayFb = this.ctx.createGain();
        delayFb.gain.value = 0.25;

        for (let i = 0; i < track.lead.length; i++) {
            const f = freq(track.lead[i]);
            const t = t0 + i * beat * 0.5;

            const osc = this.ctx.createOscillator();
            osc.type = track.leadType;
            osc.frequency.value = f;
            const g = this.ctx.createGain();
            g.gain.setValueAtTime(0.35, t);
            g.gain.setValueAtTime(0.2, t + beat * 0.15);
            g.gain.setValueAtTime(0.2, t + beat * 0.45);
            g.gain.exponentialRampToValueAtTime(0.01, t + beat * 0.48);
            const f2 = this.ctx.createBiquadFilter();
            f2.type = 'lowpass';
            f2.frequency.value = track.leadFilter;
            osc.connect(f2);
            f2.connect(g);
            g.connect(leadGain);
            const dSend = this.ctx.createGain();
            dSend.gain.value = 0.5;
            g.connect(dSend);
            dSend.connect(delay2);
            delay2.connect(delayFb);
            delayFb.connect(delay2);
            delayFb.connect(this.musicGain);
            osc.start(t);
            osc.stop(t + beat * 0.5);
            this.musicNodes.push(osc);
        }

        // === DRUMS ===
        const kickPulse = (t, vol) => {
            const osc = this.ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(200, t);
            osc.frequency.exponentialRampToValueAtTime(30, t + 0.08);
            const g = this.ctx.createGain();
            const v = vol || 0.5;
            g.gain.setValueAtTime(v, t);
            g.gain.exponentialRampToValueAtTime(0.01, t + 0.12);
            osc.connect(g);
            g.connect(this.musicGain);
            osc.start(t);
            osc.stop(t + 0.12);
            this.musicNodes.push(osc);
        };

        const snareHit = (t, vol) => {
            const buf = this._noise(0.08);
            const s = this.ctx.createBufferSource();
            s.buffer = buf;
            const g = this.ctx.createGain();
            const v = vol || 0.4;
            g.gain.setValueAtTime(v, t);
            g.gain.exponentialRampToValueAtTime(0.01, t + 0.08);
            const f = this.ctx.createBiquadFilter();
            f.type = 'highpass';
            f.frequency.value = 1500;
            s.connect(f);
            f.connect(g);
            g.connect(this.musicGain);
            s.start(t);
            s.stop(t + 0.08);
            this.musicNodes.push(s);
        };

        const crashHit = (t) => {
            const buf = this._noise(0.3);
            const s = this.ctx.createBufferSource();
            s.buffer = buf;
            const g = this.ctx.createGain();
            g.gain.setValueAtTime(0.2, t);
            g.gain.exponentialRampToValueAtTime(0.01, t + 0.3);
            const f = this.ctx.createBiquadFilter();
            f.type = 'highpass';
            f.frequency.value = 4000;
            s.connect(f);
            f.connect(g);
            g.connect(this.musicGain);
            s.start(t);
            s.stop(t + 0.3);
            this.musicNodes.push(s);
        };

        for (let b = 0; b < 32; b++) {
            const t = t0 + b * beat;
            if (b % 2 === 0) kickPulse(t, 0.5);
            if (b % 2 === 1) kickPulse(t, 0.25);
            if (b % 4 === 2) snareHit(t, 0.4);
            if (b % 4 === 0) snareHit(t, 0.2);
            if (b % 8 === 6) snareHit(t + beat * 0.5, 0.3);
            if (b % 16 === 0) crashHit(t);
        }

        const nextStart = t0 + loopLen;
        const now = this.ctx.currentTime;
        const delayMs = Math.max(0, (nextStart - now) * 1000 - 50);
        setTimeout(() => this._playMusicLoop(nextStart), delayMs);
        } catch (e) {
            console.warn('Music error:', e);
            setTimeout(() => this._playMusicLoop(), 10000);
        }
    },
};