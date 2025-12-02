import Phaser from 'phaser';
import Ninja from '../objects/Ninja';
import SoundManager from '../utils/SoundManager';

export default class GameScene extends Phaser.Scene {
    constructor() {
        super('GameScene');
    }

    init(data) {
        this.playerColor = data.playerColor || 0xffffff;
        this.mode = data.mode || 'computer';
        this.scores = data.scores || { p1: 0, p2: 0 };
        this.level = data.level || 1;
    }

    create() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // Background (Fit to screen)
        this.add.image(width / 2, height / 2, 'sky').setDisplaySize(width, height);

        // Map Generation
        this.createMap();

        // Players Group
        this.players = this.add.group();

        // Spawn Players based on mode
        if (this.mode === 'computer') {
            // 2 Player Local
            this.player1 = new Ninja(this, 100, 300, this.playerColor, 'computer', 0);
            this.player2 = new Ninja(this, width - 100, 300, 0x0000ff, 'computer', 1); // P2 Blue
            this.players.add(this.player1);
            this.players.add(this.player2);
        } else if (this.mode === 'bot') {
            // Player vs Bot
            this.player1 = new Ninja(this, 100, 300, this.playerColor, 'computer', 0); // Player controlled
            this.player2 = new Ninja(this, width - 100, 300, 0x0000ff, 'bot', 1); // Bot controlled
            this.players.add(this.player1);
            this.players.add(this.player2);
        } else {
            // Single Player / Controller
            this.player1 = new Ninja(this, width / 2, 300, this.playerColor, this.mode, 0);
            this.players.add(this.player1);
        }
        
        // Camera Bounds (Single Screen)
        this.cameras.main.setBounds(0, 0, width, height);
        this.physics.world.setBounds(0, 0, width, height);
        
        // Gravity
        this.physics.world.gravity.y = 800;

        // Weapons Group
        this.weapons = this.physics.add.group();
        
        // We will spawn weapons after "Ready" is pressed, or just spawn them now but they will fall due to gravity
        // for(let i=0; i<5; i++) this.spawnRandomWeapon(); 
        // Let's wait for Ready button to spawn weapons to keep it clean

        // Helmet of Hades
        this.helmet = this.physics.add.sprite(width / 2, 100, 'helmet');
        this.helmet.setBounce(0.4);
        this.helmet.setCollideWorldBounds(true);
        this.helmet.setVisible(false); // Hide until start
        this.helmet.disableBody(true, true);

        // Collisions
        this.physics.add.collider(this.players, this.platforms);
        this.physics.add.collider(this.weapons, this.platforms);
        this.physics.add.collider(this.helmet, this.platforms);
        
        // Hazards
        this.physics.add.overlap(this.players, this.hazards, (player, hazard) => {
            if (player.active) {
                player.takeDamage(100); // Spikes kill instantly
                player.setVelocityY(-200);
            }
        });

        this.physics.add.overlap(this.players, this.blades, (player, blade) => {
            if (player.active) {
                player.takeDamage(100); // Blades kill instantly
                player.setVelocityX(player.x < blade.x ? -400 : 400);
                player.setVelocityY(-300);
            }
        });

        this.physics.add.collider(this.players, this.trampolines, (player, tramp) => {
            if (player.body.touching.down) {
                player.setVelocityY(-900); // Big jump
            }
        });
        
        this.physics.add.overlap(this.players, this.weapons, this.collectWeapon, null, this);
        this.physics.add.overlap(this.players, this.helmet, this.collectHelmet, null, this);

        // Launch UI Scene
        this.scene.launch('UIScene', { 
            player: this.player1, 
            mode: this.mode, 
            gameScene: this,
            scores: this.scores,
            level: this.level
        });

        // Pause Input
        this.input.keyboard.on('keydown-ESC', () => {
            this.scene.pause();
            this.scene.launch('PauseScene');
        });

        // Controller Pause
        this.input.gamepad.on('down', (pad, button, index) => {
            if (index === 9) { // Start Button
                this.scene.pause();
                this.scene.launch('PauseScene');
            }
        });

        // Start Music
        if (!this.soundManager) {
            this.soundManager = new SoundManager();
            this.soundManager.playMusic();
        }
    }

    createMap() {
        this.platforms = this.physics.add.staticGroup();
        this.hazards = this.physics.add.group({ allowGravity: false, immovable: true });
        this.trampolines = this.physics.add.staticGroup();
        this.blades = this.physics.add.group({ allowGravity: false, immovable: true });

        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // Pick a random material for this level
        const materials = [
            'platform_grass', 'platform_stone', 'platform_ice', 'platform_metal', 
            'platform_wood', 'platform_brick', 'platform_neon', 'platform_sand', 
            'platform_dark', 'platform_gold'
        ];
        const levelMaterial = Phaser.Math.RND.pick(materials);

        // Ground
        this.platforms.create(width / 2, height - 32, levelMaterial).setDisplaySize(width, 64).refreshBody();

        // Random Platforms (Fit within screen)
        const platformCount = Phaser.Math.Between(5, 12); 
        for (let i = 0; i < platformCount; i++) {
            const x = Phaser.Math.Between(50, width - 50);
            const y = Phaser.Math.Between(150, height - 150);
            const scale = Phaser.Math.FloatBetween(0.3, 0.7);
            
            const platform = this.platforms.create(x, y, levelMaterial);
            platform.setScale(scale).refreshBody();

            // Add features on top of platforms
            const roll = Phaser.Math.RND.integerInRange(0, 100);
            
            if (roll < 20) { // 20% chance for Spikes
                // Fix: Spikes are 32px tall. Platform top is y - 16 (if scale 1).
                // Platform height is 32 * scale.
                // We want spikes bottom to touch platform top.
                const platformTop = y - (32 * scale) / 2;
                const spikes = this.hazards.create(x, platformTop - 16, 'spikes'); // 16 is half height of spikes (32)
                spikes.setScale(scale);
                spikes.body.setSize(30, 20);
                spikes.body.setOffset(5, 12);
            } else if (roll < 30) { // 10% chance for Trampoline
                const platformTop = y - (32 * scale) / 2;
                // Make trampoline wider to cover platform
                const tramp = this.trampolines.create(x, platformTop - 10, 'trampoline');
                tramp.setDisplaySize(400 * scale, 20); // Match platform width
                tramp.refreshBody();
            } else if (roll < 35) { // 5% chance for Blade
                const blade = this.blades.create(x, y, 'blade');
                blade.setScale(scale);
                blade.body.setCircle(25);
                // Moving blade
                this.tweens.add({
                    targets: blade,
                    x: x + 100,
                    duration: 2000,
                    yoyo: true,
                    repeat: -1,
                    ease: 'Sine.easeInOut'
                });
            }
        }
    }

    spawnRandomWeapon() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;
        const x = Phaser.Math.Between(50, width - 50);
        const y = Phaser.Math.Between(50, height - 200);
        
        // Mega Katana every 5 levels
        // Ensure level is treated as number
        const currentLevel = parseInt(this.level);
        if (currentLevel % 5 === 0 && Phaser.Math.Between(0, 100) < 20) { // 20% chance on level 5, 10, etc.
             const weapon = this.weapons.create(x, y, 'mega_katana');
             weapon.setBounce(0.5);
             weapon.setCollideWorldBounds(true);
             weapon.body.allowGravity = true;
             
             // Disappear after 20 seconds
             this.time.delayedCall(20000, () => {
                 if (weapon.active) {
                     weapon.destroy();
                 }
             });
             return;
        }

        // Pick from 20 weapons
        const weaponId = Phaser.Math.Between(0, 19);
        const weapon = this.weapons.create(x, y, `weapon_${weaponId}`);
        weapon.setBounce(0.5);
        weapon.setCollideWorldBounds(true);
        weapon.body.allowGravity = true; // Ensure gravity works
    }

    startGame() {
        // Spawn initial weapons (Reduced count)
        for(let i=0; i<3; i++) this.spawnRandomWeapon();
        
        // Mega Katana guaranteed spawn on level 5, 10, etc.
        const currentLevel = parseInt(this.level);
        if (currentLevel % 5 === 0) {
            const width = this.cameras.main.width;
            const weapon = this.weapons.create(width/2, 100, 'mega_katana');
            weapon.setBounce(0.5);
            weapon.setCollideWorldBounds(true);
            weapon.body.allowGravity = true;
            
            // Disappear after 20 seconds
            this.time.delayedCall(20000, () => {
                if (weapon.active) {
                    weapon.destroy();
                }
            });
        }
        
        // Enable Helmet
        this.helmet.enableBody(true, this.cameras.main.width / 2, 100, true, true);
        this.helmet.setVisible(true);
    }

    collectWeapon(player, weapon) {
        const type = weapon.texture.key;
        weapon.disableBody(true, true);
        player.addToInventory(type);
        player.equipWeapon(type);
        
        // Respawn weapon after delay (Increased delay)
        this.time.delayedCall(10000, () => this.spawnRandomWeapon());
    }

    collectHelmet(player, helmet) {
        helmet.disableBody(true, true);
        player.equipHelmet();
        
        // Respawn helmet after long delay
        this.time.delayedCall(15000, () => {
            helmet.enableBody(true, helmet.x, 0, true, true);
        });
    }

    handlePlayerDeath(deadPlayer) {
        // Create particles at death location
        const particles = this.add.particles(deadPlayer.x, deadPlayer.y, 'bullet', {
            speed: { min: -200, max: 200 },
            angle: { min: 0, max: 360 },
            scale: { start: 1, end: 0 },
            blendMode: 'ADD',
            lifespan: 1000,
            gravityY: 800
        });
        
        // Don't hide immediately, let the player see the hit
        deadPlayer.setTint(0xff0000); // Turn red
        
        // Clear weapons immediately
        this.weapons.clear(true, true);

        // Find winner (anyone who is NOT the dead player)
        // Note: deadPlayer.active is set to false in Ninja.js, so we look for active players
        const winner = this.players.getChildren().find(p => p !== deadPlayer && p.active);
        
        // Safety check: If no winner found (e.g. both died same time), default to P1 or just restart
        const winnerIndex = winner ? winner.playerIndex : (deadPlayer.playerIndex === 0 ? 1 : 0);
        const winnerColor = winner ? winner.originalColor.toString(16).padStart(6, '0') : 'ffffff';

        // Update Scores
        if (winnerIndex === 0) this.scores.p1++;
        else this.scores.p2++;

        // Stop UI Scene
        this.scene.stop('UIScene');

        // Start WinScene after short delay
        this.time.delayedCall(1000, () => {
            // Clean up the dead player now
            if (deadPlayer && deadPlayer.destroy) {
                deadPlayer.destroy();
            }
            this.scene.start('WinScene', {
                winner: winnerIndex,
                scores: this.scores,
                mode: this.mode,
                playerColor: this.playerColor,
                level: this.level,
                winnerColor: winnerColor
            });
        });
    }

    update(time, delta) {
        this.players.children.iterate((player) => {
            if (player) player.update(time, delta);
        });
        
        // Rotate blades
        this.blades.children.iterate(blade => {
            if (blade) blade.rotation += 0.1;
        });
    }
}
