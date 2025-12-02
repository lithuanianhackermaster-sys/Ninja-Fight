import Phaser from 'phaser';

export default class Ninja extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, color, mode, playerIndex = 0) {
        // Map player index to texture key
        const keys = ['ninja_red', 'ninja_green', 'ninja_yellow', 'ninja_white'];
        const textureKey = keys[playerIndex % keys.length];
        
        super(scene, x, y, textureKey);
        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.animPrefix = textureKey;
        // Store hex color for win screen text
        const colors = [0xcc0000, 0x00cc00, 0xcccc00, 0xeeeeee];
        this.originalColor = colors[playerIndex % colors.length];
        
        this.setCollideWorldBounds(true);
        this.mode = mode;
        this.playerIndex = playerIndex;

        // Physics
        this.setDragX(1000);
        this.setMaxVelocity(300, 600);

        // Properties
        this.jumpCount = 0;
        this.maxJumps = 3;
        this.inventory = [];
        this.health = 100;
        this.isShielding = false;
        this.isAttacking = false;
        this.isInvisible = false;
        this.currentWeapon = null;

        // Input
        this.setupInput(scene);

        // Joystick
        this.joystickX = 0;

        // Controller
        this.pad = null;
        if (scene.input.gamepad.total > this.playerIndex) {
            this.pad = scene.input.gamepad.getPad(this.playerIndex);
        }

        // Bot
        this.isBot = this.mode.startsWith('bot');
        this.botTimer = 0;
        this.botMoveDir = 0;
        this.isInvulnerable = false;
        this.isShieldingTimerActive = false;

        this.createAnimations(scene);

        // Weapon Sprite (Child)
        this.weaponSprite = scene.add.sprite(x, y, 'weapon_1'); // Default to Sword
        this.weaponSprite.setVisible(true); // Always visible (Katana)
        this.weaponSprite.setOrigin(0.5, 1); // Hold from handle
        this.currentWeapon = 'weapon_1'; // Start with sword

        // Shield Graphics
        this.shieldGraphics = scene.add.graphics();
        this.shieldGraphics.setVisible(false);

        // Health Bar
        this.healthBar = scene.add.graphics();
        this.updateHealthBar();
    }

    updateHealthBar() {
        this.healthBar.clear();
        this.healthBar.fillStyle(0x000000);
        this.healthBar.fillRect(this.x - 20, this.y - 50, 40, 6); // Moved up for bigger sprite
        this.healthBar.fillStyle(0x00ff00);
        this.healthBar.fillRect(this.x - 19, this.y - 49, 38 * (this.health / 100), 4);
    }

    createAnimations(scene) {
        const key = this.animPrefix;
        if (!scene.anims.exists(`${key}-idle`)) {
            scene.anims.create({ 
                key: `${key}-idle`, 
                frames: [{ key: key, frame: 0 }], 
                frameRate: 10, 
                repeat: -1 
            });
            scene.anims.create({ 
                key: `${key}-run`, 
                frames: [
                    { key: key, frame: 1 },
                    { key: key, frame: 2 }
                ], 
                frameRate: 10, 
                repeat: -1 
            });
            scene.anims.create({ 
                key: `${key}-attack`, 
                frames: [{ key: key, frame: 3 }], 
                frameRate: 10, 
                repeat: 0 
            });
            scene.anims.create({ 
                key: `${key}-jump`, 
                frames: [{ key: key, frame: 4 }], 
                frameRate: 10, 
                repeat: -1 
            });
            scene.anims.create({ 
                key: `${key}-fall`, 
                frames: [{ key: key, frame: 6 }], 
                frameRate: 10, 
                repeat: -1 
            });
            scene.anims.create({ 
                key: `${key}-shield`, 
                frames: [{ key: key, frame: 5 }], 
                frameRate: 10, 
                repeat: -1 
            });
            scene.anims.create({ 
                key: `${key}-fly`, 
                frames: [
                    { key: key, frame: 7 },
                    { key: key, frame: 8 }
                ], 
                frameRate: 10, 
                repeat: -1 
            });
        }
        this.anims.play(`${key}-idle`);
    }

    setupInput(scene) {
        if (this.mode === 'computer') {
            if (this.playerIndex === 0) {
                this.keys = scene.input.keyboard.addKeys({
                    up: Phaser.Input.Keyboard.KeyCodes.W,
                    left: Phaser.Input.Keyboard.KeyCodes.A,
                    down: Phaser.Input.Keyboard.KeyCodes.S,
                    right: Phaser.Input.Keyboard.KeyCodes.D,
                    attack: Phaser.Input.Keyboard.KeyCodes.Q,
                    shield: Phaser.Input.Keyboard.KeyCodes.E,
                    fly: Phaser.Input.Keyboard.KeyCodes.R
                });
            } else {
                this.keys = scene.input.keyboard.addKeys({
                    up: Phaser.Input.Keyboard.KeyCodes.UP,
                    left: Phaser.Input.Keyboard.KeyCodes.LEFT,
                    down: Phaser.Input.Keyboard.KeyCodes.DOWN,
                    right: Phaser.Input.Keyboard.KeyCodes.RIGHT,
                    attack: Phaser.Input.Keyboard.KeyCodes.FORWARD_SLASH, // Changed to /
                    shield: Phaser.Input.Keyboard.KeyCodes.PERIOD,
                    fly: Phaser.Input.Keyboard.KeyCodes.SEMICOLON // ; key (or :)
                });
            }
        }
    }

    update(time, delta) {
        if (!this.active) return;

        let moveX = 0;
        let jumpPressed = false;
        let attackPressed = false;
        let shieldPressed = false;
        let flyPressed = false;

        if (this.isBot) {
            this.updateBotLogic(time);
            moveX = this.botMoveDir;
        } else {
            if (this.mode === 'computer' && this.keys) {
                if (this.keys.left.isDown) moveX = -1;
                else if (this.keys.right.isDown) moveX = 1;
                if (Phaser.Input.Keyboard.JustDown(this.keys.up)) jumpPressed = true;
                if (Phaser.Input.Keyboard.JustDown(this.keys.attack)) attackPressed = true;
                if (this.keys.shield.isDown) shieldPressed = true;
                if (this.keys.fly.isDown) flyPressed = true;
            }
            if (this.mode === 'phone' && this.joystickX !== 0) moveX = this.joystickX;
            if (this.mode === 'controller' && this.pad) {
                const axisH = this.pad.axes[0].getValue();
                if (Math.abs(axisH) > 0.1) moveX = axisH;
                if (this.pad.buttons[0].pressed && this.body.touching.down) jumpPressed = true;
                if (this.pad.buttons[2].pressed) attackPressed = true;
                if (this.pad.buttons[1].pressed) shieldPressed = true;
                if (this.pad.buttons[3].pressed) flyPressed = true; // Y button to fly
            }
        }

        // Flying Logic
        if (flyPressed) {
            this.setVelocityY(-300); // Fly up
            this.anims.play(`${this.animPrefix}-fly`, true);
        }

        // Shield Logic
        this.isShielding = shieldPressed || this.isShieldingTimerActive;
        if (this.isShielding) {
            // Force Field Visual
            this.shieldGraphics.clear();
            this.shieldGraphics.lineStyle(2, 0x00ffff, 0.8);
            this.shieldGraphics.strokeCircle(this.x, this.y, 30);
            this.shieldGraphics.setVisible(true);
            moveX *= 0.5;
            if (!this.isAttacking) this.anims.play(`${this.animPrefix}-shield`, true);
        } else {
            this.shieldGraphics.setVisible(false);
            this.setAlpha(this.isInvisible ? 0.1 : 1);
        }

        // Movement
        if (moveX !== 0) {
            this.setAccelerationX(moveX * 800);
            this.setFlipX(moveX < 0);
            if (this.body.touching.down && !this.isAttacking && !this.isShielding) this.anims.play(`${this.animPrefix}-run`, true);
        } else {
            this.setAccelerationX(0);
            if (this.body.touching.down && !this.isAttacking && !this.isShielding) this.anims.play(`${this.animPrefix}-idle`, true);
        }

        if (!this.body.touching.down && !this.isAttacking && !this.isShielding) {
            if (this.body.velocity.y > 0) {
                this.anims.play(`${this.animPrefix}-fall`, true);
            } else {
                this.anims.play(`${this.animPrefix}-jump`, true);
            }
        }

        if (jumpPressed) this.jump();
        if (attackPressed) this.attack();

        // Update Weapon Position (Better placement)
        if (this.weaponSprite.visible) {
            this.weaponSprite.x = this.x + (this.flipX ? -12 : 12);
            this.weaponSprite.y = this.y + 10;
            this.weaponSprite.setFlipX(this.flipX);
            // Rotate slightly based on movement
            this.weaponSprite.setRotation(this.flipX ? -0.5 : 0.5);
        }

        // Update Health Bar Position
        this.updateHealthBar();

        // Update Shield Position
        if (this.isShielding) {
            this.shieldGraphics.clear();
            this.shieldGraphics.lineStyle(2, 0x00ffff);
            this.shieldGraphics.strokeCircle(this.x, this.y, 40);
        }
    }

    updateBotLogic(time) {
        if (time > this.botTimer) {
            // More aggressive movement
            this.botMoveDir = Phaser.Math.RND.pick([-1, 0, 1]);
            
            // Jump more often
            if (Phaser.Math.RND.integerInRange(0, 100) > 60) this.jump();
            
            // Attack very aggressively if close
            // Find nearest player
            let target = null;
            this.scene.players.children.iterate(p => {
                if (p !== this && p.active) target = p;
            });

            if (target) {
                const dist = Phaser.Math.Distance.Between(this.x, this.y, target.x, target.y);
                if (dist < 100) {
                    // Close range: Attack!
                    this.attack();
                    // Face target
                    this.botMoveDir = target.x > this.x ? 1 : -1;
                } else if (dist < 300) {
                    // Medium range: Move towards
                    this.botMoveDir = target.x > this.x ? 1 : -1;
                    // Randomly shoot if has gun
                    if (this.currentWeapon && (this.currentWeapon.includes('weapon_0') || this.currentWeapon.includes('weapon_2'))) {
                         if (Phaser.Math.RND.integerInRange(0, 100) > 50) this.attack();
                    }
                }
            } else {
                // Random attack just in case
                if (Phaser.Math.RND.integerInRange(0, 100) > 80) this.attack();
            }

            this.botTimer = time + Phaser.Math.RND.integerInRange(200, 800); // Faster updates
        }
    }

    setJoystickInput(x) { this.joystickX = x; }

    shield() {
        this.isShieldingTimerActive = true;
        this.isShielding = true;
        this.shieldGraphics.setVisible(true);
        this.shieldGraphics.clear();
        this.shieldGraphics.lineStyle(2, 0x00ffff);
        this.shieldGraphics.strokeCircle(this.x, this.y, 40);
        
        // Shield lasts for 1 second
        this.scene.time.delayedCall(1000, () => {
            this.isShieldingTimerActive = false;
            this.isShielding = false;
            this.shieldGraphics.setVisible(false);
        });
    }

    jump() {
        if (this.body.touching.down) this.jumpCount = 0;
        if (this.jumpCount < this.maxJumps) {
            this.setVelocityY(-400);
            this.jumpCount++;
        }
    }

    attack() {
        if (this.isAttacking || this.isShielding) return;
        this.isAttacking = true;
        this.anims.play(`${this.animPrefix}-attack`);
        
        // Hide separate weapon sprite since it's drawn in the animation
        if (this.weaponSprite) this.weaponSprite.setVisible(false);
        
        // Magic / Gun Particles
        if (this.currentWeapon && (this.currentWeapon.includes('weapon_0') || this.currentWeapon.includes('weapon_2'))) {
            // Gun or Staff
            const startX = this.flipX ? this.x - 30 : this.x + 30;
            const endX = this.flipX ? this.x - 400 : this.x + 400;
            
            // Laser Beam
            const line = this.scene.add.line(0, 0, startX, this.y, endX, this.y, 0x00ffff);
            line.setLineWidth(4);
            line.setAlpha(0.8);
            this.scene.tweens.add({
                targets: line,
                alpha: 0,
                duration: 200,
                onComplete: () => line.destroy()
            });

            // Particles
            const particles = this.scene.add.particles(startX, this.y, 'bullet', {
                speed: { min: 100, max: 300 },
                angle: this.flipX ? { min: 160, max: 200 } : { min: -20, max: 20 },
                scale: { start: 0.5, end: 0 },
                lifespan: 300,
                blendMode: 'ADD'
            });
            this.scene.time.delayedCall(300, () => particles.destroy());
        }

        // Check for hit
        const hitBox = new Phaser.Geom.Rectangle(
            this.flipX ? this.x - 40 : this.x,
            this.y - 20,
            40,
            40
        );

        // Simple overlap check with other players
        this.scene.players.children.iterate(other => {
            if (other !== this && other.active) {
                if (Phaser.Geom.Rectangle.Overlaps(hitBox, other.getBounds())) {
                    let damage = 10; // Punch
                    if (this.currentWeapon === 'mega_katana') damage = 50; // 2-shot (100 health)
                    else if (this.currentWeapon) damage = 25; // Normal weapon

                    // Win Streak Bonus (10+ wins = 20% more damage)
                    const myScore = this.playerIndex === 0 ? this.scene.scores.p1 : this.scene.scores.p2;
                    if (myScore >= 10) {
                        damage *= 1.2;
                    }

                    other.takeDamage(damage);
                    // Knockback
                    other.setVelocityX(this.flipX ? -300 : 300);
                    other.setVelocityY(-200);
                }
            }
        });

        this.once('animationcomplete', () => {
            this.isAttacking = false;
            this.anims.play(`${this.animPrefix}-idle`);
            // Show weapon sprite again
            if (this.weaponSprite) this.weaponSprite.setVisible(true);
        });
    }

    equipWeapon(textureKey) {
        this.currentWeapon = textureKey;
        this.weaponSprite.setTexture(textureKey);
        this.weaponSprite.setVisible(true);
    }

    equipHelmet() {
        this.isInvisible = true;
        this.isInvulnerable = true;
        this.setAlpha(0.5); // Ghostly
        
        // Timer for 40 seconds
        this.scene.time.delayedCall(40000, () => {
            this.isInvisible = false;
            this.isInvulnerable = false;
            this.setAlpha(1);
        });
    }

    takeDamage(amount) {
        if (this.isInvulnerable || this.health <= 0) return; // Can't be hurt or already dead
        if (this.isShielding) amount *= 0.1;
        this.health -= amount;
        this.updateHealthBar();
        if (this.health <= 0) {
            this.health = 0;
            this.updateHealthBar();
            // Let the scene handle the death sequence. Do NOT destroy immediately.
            this.scene.handlePlayerDeath(this);
            // Just disable input/physics for now
            this.body.enable = false;
            this.active = false; 
        }
    }

    addToInventory(item) {
        if (this.inventory.length < 6) {
            this.inventory.push(item);
            console.log('Added to inventory:', item);
        }
    }
}
