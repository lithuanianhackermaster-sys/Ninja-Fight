import Phaser from 'phaser';

export default class BootScene extends Phaser.Scene {
    constructor() {
        super('BootScene');
    }

    preload() {
        // We will generate assets in create()
    }

    create() {
        this.generateTextures();
        this.scene.start('MenuScene');
    }

    generateTextures() {
        // 1. Sky Background (Night Time for Moon)
        const sky = this.make.graphics({ x: 0, y: 0, add: false });
        sky.fillGradientStyle(0x000033, 0x000033, 0x111144, 0x111144, 1); // Dark Blue/Black
        sky.fillRect(0, 0, 800, 600);
        
        // Moon
        sky.fillStyle(0xFFFFFF, 1);
        sky.fillCircle(700, 100, 40);
        // Crater/Shadow to make it look like a moon
        sky.fillStyle(0xEEEEEE, 1);
        sky.fillCircle(710, 90, 10);
        sky.fillCircle(690, 110, 8);
        
        // Stars
        sky.fillStyle(0xFFFFFF, 0.8);
        for(let i=0; i<50; i++) {
            const x = Math.random() * 800;
            const y = Math.random() * 600;
            const size = Math.random() * 2;
            sky.fillCircle(x, y, size);
        }
        
        sky.generateTexture('sky', 800, 600);

        // 2. Platform Textures (10 Variants)
        this.createPlatformTextures();

        // 3. Samurai Spritesheet (Was Ninja)
        this.createSamuraiTexture();

        // 4. Weapons (20 Variants)
        this.createWeaponTextures();

        // 5. Helmet of Hades
        const helmet = this.make.graphics({ x: 0, y: 0, add: false });
        helmet.fillStyle(0x330000); // Dark red/black
        helmet.fillCircle(16, 16, 14);
        helmet.fillStyle(0xff0000); // Glowing eyes
        helmet.fillRect(10, 12, 4, 4);
        helmet.fillRect(18, 12, 4, 4);
        // Horns
        helmet.fillStyle(0xaaaaaa);
        helmet.beginPath(); helmet.moveTo(4, 10); helmet.lineTo(10, 4); helmet.lineTo(12, 10); helmet.fill();
        helmet.beginPath(); helmet.moveTo(28, 10); helmet.lineTo(22, 4); helmet.lineTo(20, 10); helmet.fill();
        helmet.generateTexture('helmet', 32, 32);

        // Bullet
        const bullet = this.make.graphics({ x: 0, y: 0, add: false });
        bullet.fillStyle(0xffff00);
        bullet.fillCircle(4, 4, 4);
        bullet.generateTexture('bullet', 8, 8);

        // --- Map Features ---
        
        // Spikes
        const spikes = this.make.graphics({ x: 0, y: 0, add: false });
        spikes.fillStyle(0x999999);
        for(let i=0; i<4; i++) {
            spikes.beginPath();
            spikes.moveTo(i*10, 32);
            spikes.lineTo(i*10 + 5, 0);
            spikes.lineTo(i*10 + 10, 32);
            spikes.fill();
        }
        spikes.generateTexture('spikes', 40, 32);

        // Trampoline
        const tramp = this.make.graphics({ x: 0, y: 0, add: false });
        tramp.fillStyle(0x333333);
        tramp.fillRect(0, 10, 40, 10); // Base
        tramp.fillStyle(0x00ff00);
        tramp.fillRect(2, 8, 36, 4); // Pad
        tramp.generateTexture('trampoline', 40, 20);

        // Blade (Rotating)
        const blade = this.make.graphics({ x: 0, y: 0, add: false });
        blade.fillStyle(0xcccccc);
        blade.fillCircle(32, 32, 30); // Disc
        blade.fillStyle(0xff0000); // Center
        blade.fillCircle(32, 32, 8);
        // Blades
        blade.fillStyle(0xeeeeee);
        blade.beginPath(); blade.moveTo(32, 32); blade.lineTo(60, 10); blade.lineTo(64, 32); blade.fill();
        blade.beginPath(); blade.moveTo(32, 32); blade.lineTo(4, 60); blade.lineTo(0, 32); blade.fill();
        blade.beginPath(); blade.moveTo(32, 32); blade.lineTo(10, 4); blade.lineTo(32, 0); blade.fill();
        blade.beginPath(); blade.moveTo(32, 32); blade.lineTo(54, 60); blade.lineTo(32, 64); blade.fill();
        blade.generateTexture('blade', 64, 64);
    }

    createPlatformTextures() {
        const createPlat = (key, color, topColor, detailColor) => {
            const p = this.make.graphics({ x: 0, y: 0, add: false });
            p.fillStyle(color);
            p.fillRect(0, 0, 400, 32);
            
            if (detailColor) {
                p.fillStyle(detailColor);
                for(let i=0; i<10; i++) {
                    p.fillRect(i * 40, 0, 38, 15);
                    p.fillRect(i * 40 + 20, 16, 38, 15);
                }
            }
            
            if (topColor) {
                p.fillStyle(topColor);
                p.fillRect(0, 0, 400, 4);
            }
            p.generateTexture(key, 400, 32);
        };

        // 1. Grass (Standard)
        createPlat('platform_grass', 0x444444, 0x228822, 0x555555);
        // 2. Ice
        createPlat('platform_ice', 0x88ccff, 0xffffff, 0xaaddff);
        // 3. Stone
        createPlat('platform_stone', 0x666666, 0x888888, 0x555555);
        // 4. Tech
        createPlat('platform_tech', 0x000000, 0x00ff00, 0x111111);
        // 5. Brick
        createPlat('platform_brick', 0xaa4400, 0xcc6600, 0x883300);
        // 6. Wood
        createPlat('platform_wood', 0x8b4513, 0xa0522d, 0x6b3008);
        // 7. Metal
        createPlat('platform_metal', 0x999999, 0xcccccc, 0x777777);
        // 8. Candy
        createPlat('platform_candy', 0xff69b4, 0xffffff, 0xff1493);
        // 9. Gold
        createPlat('platform_gold', 0xffd700, 0xffff00, 0xdaa520);
        // 10. Dark
        createPlat('platform_dark', 0x220022, 0x440044, 0x110011);
    }

    createWeaponTextures() {
        // Generate 20 weapons
        for (let i = 0; i < 20; i++) {
            const graphics = this.make.graphics({ x: 0, y: 0, add: false });
            const type = i % 4; // 0: Gun, 1: Sword, 2: Staff, 3: Bow
            
            if (type === 0) { // Gun
                graphics.fillStyle(0x333333);
                graphics.fillRect(0, 4, 24, 6); // Barrel
                graphics.fillStyle(0x5c4033);
                graphics.fillRect(0, 4, 8, 10); // Handle
                // Random details
                if (Math.random() > 0.5) { graphics.fillStyle(0xffd700); graphics.fillRect(10, 2, 4, 4); } // Gold sight
            } else if (type === 1) { // Sword
                graphics.fillStyle(0xcccccc);
                graphics.fillRect(10, 0, 4, 24); // Blade
                graphics.fillStyle(0x8b4513);
                graphics.fillRect(6, 24, 12, 4); // Guard
                graphics.fillRect(10, 28, 4, 8); // Handle
            } else if (type === 2) { // Staff
                graphics.fillStyle(0x8b4513);
                graphics.fillRect(10, 0, 4, 36); // Pole
                graphics.fillStyle(Phaser.Math.RND.pick([0xff0000, 0x00ff00, 0x0000ff, 0xff00ff])); // Magic Gem
                graphics.fillCircle(12, 4, 6);
            } else if (type === 3) { // Bow
                graphics.lineStyle(2, 0x8b4513);
                graphics.beginPath(); graphics.arc(8, 16, 16, -Math.PI/2, Math.PI/2, true); graphics.stroke();
                graphics.lineStyle(1, 0xffffff);
                graphics.beginPath(); graphics.moveTo(8, 0); graphics.lineTo(8, 32); graphics.stroke();
            }

            graphics.generateTexture(`weapon_${i}`, 32, 36);
        }
    }

    createSamuraiTexture() {
        const players = [
            { key: 'ninja_red', armorColor: '#cc0000' },
            { key: 'ninja_green', armorColor: '#00cc00' },
            { key: 'ninja_yellow', armorColor: '#cccc00' },
            { key: 'ninja_white', armorColor: '#eeeeee' }
        ];

        players.forEach(player => {
            const frameWidth = 64;
            const frameHeight = 64;
            const canvas = document.createElement('canvas');
            canvas.width = frameWidth * 9; // Fixed: Width for 9 frames (0-8)
            canvas.height = frameHeight;
            const ctx = canvas.getContext('2d');

            const drawSamurai = (x, action) => {
                const cx = x + 32;
                const cy = 32;

                // --- Wings (Angel) ---
                // Draw wings first so they are behind the body
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                
                if (action === 'fly1') {
                    // Wings Up
                    // Left Wing
                    ctx.moveTo(cx - 10, 24);
                    ctx.quadraticCurveTo(cx - 30, 0, cx - 40, 10);
                    ctx.quadraticCurveTo(cx - 35, 20, cx - 20, 30);
                    ctx.lineTo(cx - 10, 24);
                    // Right Wing
                    ctx.moveTo(cx + 10, 24);
                    ctx.quadraticCurveTo(cx + 30, 0, cx + 40, 10);
                    ctx.quadraticCurveTo(cx + 35, 20, cx + 20, 30);
                    ctx.lineTo(cx + 10, 24);
                } else if (action === 'fly2') {
                    // Wings Down
                    // Left Wing
                    ctx.moveTo(cx - 10, 24);
                    ctx.quadraticCurveTo(cx - 30, 30, cx - 40, 40);
                    ctx.quadraticCurveTo(cx - 35, 50, cx - 20, 40);
                    ctx.lineTo(cx - 10, 24);
                    // Right Wing
                    ctx.moveTo(cx + 10, 24);
                    ctx.quadraticCurveTo(cx + 30, 30, cx + 40, 40);
                    ctx.quadraticCurveTo(cx + 35, 50, cx + 20, 40);
                    ctx.lineTo(cx + 10, 24);
                } else {
                    // Normal Wings (Resting)
                    // Left Wing
                    ctx.moveTo(cx - 10, 24);
                    ctx.quadraticCurveTo(cx - 30, 10, cx - 40, 20);
                    ctx.quadraticCurveTo(cx - 35, 30, cx - 20, 30);
                    ctx.lineTo(cx - 10, 24);
                    // Right Wing
                    ctx.moveTo(cx + 10, 24);
                    ctx.quadraticCurveTo(cx + 30, 10, cx + 40, 20);
                    ctx.quadraticCurveTo(cx + 35, 30, cx + 20, 30);
                    ctx.lineTo(cx + 10, 24);
                }
                ctx.fill();

                // --- Colors ---
                const armor = player.armorColor;
                const gold = '#ffd700';
                const black = '#111111';
                const darkGrey = armor; // Undersuit matches armor color

                // --- Legs (Hakama) ---
                ctx.fillStyle = darkGrey;
                
                const drawLeg = (x, y, w, h, angle) => {
                    ctx.save();
                    ctx.translate(x + w/2, y);
                    ctx.rotate(angle);
                    ctx.fillRect(-w/2, 0, w, h);
                    ctx.restore();
                };

                if (action === 'jump' || action === 'fall') {
                    drawLeg(cx - 12, 36, 8, 14, -0.2);
                    drawLeg(cx + 4, 36, 8, 14, 0.2);
                } else if (action === 'run1') {
                    // Left leg forward (rotate forward) - Reduced movement
                    drawLeg(cx - 12, 36, 8, 18, -0.3);
                    // Right leg back (rotate back)
                    drawLeg(cx + 4, 36, 8, 18, 0.3);
                } else if (action === 'run2') {
                    // Right leg forward
                    drawLeg(cx - 12, 36, 8, 18, 0.3);
                    // Left leg back
                    drawLeg(cx + 4, 36, 8, 18, -0.3);
                } else {
                    // Idle
                    ctx.fillRect(cx - 10, 40, 8, 18);
                    ctx.fillRect(cx + 2, 40, 8, 18);
                }

                // --- Body Armor (Do) ---
                ctx.fillStyle = armor;
                ctx.beginPath();
                ctx.moveTo(cx - 12, 20);
                ctx.lineTo(cx + 12, 20);
                ctx.lineTo(cx + 10, 42);
                ctx.lineTo(cx - 10, 42);
                ctx.fill();
                
                // Gold Trim
                ctx.fillStyle = gold;
                ctx.fillRect(cx - 11, 26, 22, 2);
                ctx.fillRect(cx - 10, 32, 20, 2);
                ctx.fillRect(cx - 10, 38, 20, 2);

                // --- Shoulder Pads (Sode) ---
                ctx.fillStyle = armor;
                ctx.beginPath(); ctx.moveTo(cx - 12, 20); ctx.lineTo(cx - 24, 24); ctx.lineTo(cx - 22, 34); ctx.lineTo(cx - 12, 28); ctx.fill();
                ctx.beginPath(); ctx.moveTo(cx + 12, 20); ctx.lineTo(cx + 24, 24); ctx.lineTo(cx + 22, 34); ctx.lineTo(cx + 12, 28); ctx.fill();
                ctx.strokeStyle = gold; ctx.lineWidth = 2;
                ctx.beginPath(); ctx.moveTo(cx - 12, 20); ctx.lineTo(cx - 24, 24); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(cx + 12, 20); ctx.lineTo(cx + 24, 24); ctx.stroke();

                // --- Head ---
                // Face (Mask/Mempo) - Now White
                ctx.fillStyle = '#ffffff';
                ctx.beginPath(); ctx.arc(cx, 16, 9, 0, Math.PI * 2); ctx.fill();
                
                // Halo
                ctx.strokeStyle = gold;
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.ellipse(cx, 6, 12, 4, 0, 0, Math.PI * 2);
                ctx.stroke();

                // Eyes (Cute: Black with Blue)
                ctx.fillStyle = '#000000';
                // Left Eye
                ctx.beginPath(); ctx.arc(cx - 4, 15, 3, 0, Math.PI * 2); ctx.fill();
                // Right Eye
                ctx.beginPath(); ctx.arc(cx + 4, 15, 3, 0, Math.PI * 2); ctx.fill();
                
                // Blue pupils/glint
                ctx.fillStyle = '#0000ff';
                ctx.beginPath(); ctx.arc(cx - 3, 14, 1, 0, Math.PI * 2); ctx.fill();
                ctx.beginPath(); ctx.arc(cx + 5, 14, 1, 0, Math.PI * 2); ctx.fill();

                // Helmet
                ctx.fillStyle = armor;
                ctx.beginPath(); ctx.arc(cx, 12, 10, Math.PI, 0); ctx.fill();
                ctx.fillStyle = gold;
                ctx.fillRect(cx - 12, 12, 24, 3);
                
                // Horns
                ctx.fillStyle = gold;
                ctx.beginPath();
                ctx.moveTo(cx, 12);
                ctx.quadraticCurveTo(cx - 15, 0, cx - 20, -5);
                ctx.lineTo(cx - 16, 5);
                ctx.lineTo(cx, 12);
                ctx.fill();
                ctx.beginPath();
                ctx.moveTo(cx, 12);
                ctx.quadraticCurveTo(cx + 15, 0, cx + 20, -5);
                ctx.lineTo(cx + 16, 5);
                ctx.lineTo(cx, 12);
                ctx.fill();
                
                ctx.fillStyle = gold;
                ctx.beginPath(); ctx.arc(cx, 8, 3, 0, Math.PI*2); ctx.fill();

                // --- Arms ---
                ctx.strokeStyle = darkGrey;
                ctx.lineWidth = 6;
                ctx.lineCap = 'round';

                // Helper to draw arm with gauntlet
                const drawArm = (x1, y1, x2, y2) => {
                    ctx.strokeStyle = darkGrey;
                    ctx.lineWidth = 6;
                    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
                    // Gauntlet (lower half of arm)
                    const mx = (x1 + x2) / 2;
                    const my = (y1 + y2) / 2;
                    ctx.strokeStyle = armor;
                    ctx.lineWidth = 7; // Slightly thicker
                    ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(x2, y2); ctx.stroke();
                    // Gold trim on gauntlet
                    ctx.strokeStyle = gold;
                    ctx.lineWidth = 2;
                    ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx + (x2-x1)*0.2, my + (y2-y1)*0.2); ctx.stroke();
                };

                if (action === 'idle') {
                    drawArm(cx - 12, 24, cx - 16, 36);
                    drawArm(cx + 12, 24, cx + 16, 36);
                } else if (action === 'run1') {
                    // Arms steady while running (as requested)
                    drawArm(cx - 12, 24, cx - 16, 36); 
                    drawArm(cx + 12, 24, cx + 16, 36);
                } else if (action === 'run2') {
                    drawArm(cx - 12, 24, cx - 16, 36);
                    drawArm(cx + 12, 24, cx + 16, 36);
                } else if (action === 'attack') {
                    // Arm forward holding sword
                    drawArm(cx - 12, 24, cx + 20, 24);
                    
                    // Draw Katana in hand
                    ctx.save();
                    ctx.translate(cx + 20, 24);
                    ctx.rotate(0); // Straight out
                    
                    // Handle
                    ctx.fillStyle = '#8b4513';
                    ctx.fillRect(0, -2, 8, 4);
                    // Guard
                    ctx.fillStyle = gold;
                    ctx.fillRect(8, -6, 4, 12);
                    // Blade
                    ctx.fillStyle = '#cccccc'; // Silver
                    ctx.fillRect(12, -2, 30, 4);
                    // Shine
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(12, -2, 25, 1);
                    
                    ctx.restore();

                } else if (action === 'jump') {
                    drawArm(cx - 12, 24, cx - 20, 18);
                    drawArm(cx + 12, 24, cx + 20, 18);
                } else if (action === 'fall') {
                    // Arms up flailing
                    drawArm(cx - 12, 24, cx - 22, 10);
                    drawArm(cx + 12, 24, cx + 22, 10);
                } else if (action === 'shield') {
                    drawArm(cx - 12, 24, cx, 30);
                    drawArm(cx + 12, 24, cx, 30);
                } else if (action === 'fly1' || action === 'fly2') {
                    // Arms out like Superman
                    drawArm(cx - 12, 24, cx - 20, 10);
                    drawArm(cx + 12, 24, cx + 20, 10);
                }
            };

            drawSamurai(0, 'idle');
            drawSamurai(frameWidth, 'run1');
            drawSamurai(frameWidth * 2, 'run2');
            drawSamurai(frameWidth * 3, 'attack');
            drawSamurai(frameWidth * 4, 'jump');
            drawSamurai(frameWidth * 5, 'shield');
            drawSamurai(frameWidth * 6, 'fall');
            drawSamurai(frameWidth * 7, 'fly1');
            drawSamurai(frameWidth * 8, 'fly2');

            this.textures.addCanvas(player.key, canvas);

            const texture = this.textures.get(player.key);
            texture.add(0, 0, 0, 0, frameWidth, frameHeight);
            texture.add(1, 0, frameWidth, 0, frameWidth, frameHeight);
            texture.add(2, 0, frameWidth * 2, 0, frameWidth, frameHeight);
            texture.add(3, 0, frameWidth * 3, 0, frameWidth, frameHeight);
            texture.add(4, 0, frameWidth * 4, 0, frameWidth, frameHeight);
            texture.add(5, 0, frameWidth * 5, 0, frameWidth, frameHeight);
            texture.add(6, 0, frameWidth * 6, 0, frameWidth, frameHeight);
            texture.add(7, 0, frameWidth * 7, 0, frameWidth, frameHeight);
            texture.add(8, 0, frameWidth * 8, 0, frameWidth, frameHeight);
        });

        // Mega Katana
        const mega = this.make.graphics({ x: 0, y: 0, add: false });
        mega.fillStyle(0xff00ff); // Purple glow
        mega.fillRect(0, 0, 48, 12);
        mega.fillStyle(0xffffff); // Blade
        mega.fillRect(4, 2, 40, 8);
        mega.generateTexture('mega_katana', 48, 12);
    }
}
