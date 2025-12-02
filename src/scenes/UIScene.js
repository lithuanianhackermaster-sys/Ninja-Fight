import Phaser from 'phaser';

export default class UIScene extends Phaser.Scene {
    constructor() {
        super('UIScene');
    }

    init(data) {
        this.player = data.player;
        this.mode = data.mode;
        this.gameScene = data.gameScene;
        this.scores = data.scores || { p1: 0, p2: 0 };
        this.level = data.level || 1;
    }

    create() {
        const width = this.cameras.main.width;

        // Score & Level UI
        this.createScoreUI(width);

        // Pause Button (Top Right)
        this.createButton(width - 50, 50, '||', 0x333333, () => {
            this.scene.pause('GameScene');
            this.scene.launch('PauseScene');
        });

        // Ready Button (Green)
        this.createReadyButton(width / 2, 150); // Moved down a bit

        // Touch Controls (only if touch enabled or forced for testing)
        if (this.mode === 'phone' || this.mode === 'bot-phone') {
            this.createTouchControls();
        }
    }

    createScoreUI(width) {
        // Level Counter (Top Center)
        this.add.text(width / 2, 30, `LEVEL ${this.level}`, {
            fontSize: '24px',
            fill: '#fff',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        // Player 1 Score (Top Left)
        this.add.text(20, 20, `P1 WINS: ${this.scores.p1}`, {
            fontSize: '20px',
            fill: '#ffffff' // White (P1 is usually white/custom)
        });

        // Player 2 Score (Top Right - Offset by pause button)
        this.add.text(width - 200, 20, `P2 WINS: ${this.scores.p2}`, {
            fontSize: '20px',
            fill: '#0000ff' // Blue
        });
    }

    createReadyButton(x, y) {
        const btn = this.add.rectangle(x, y, 200, 60, 0x00ff00).setInteractive();
        const text = this.add.text(x, y, 'READY', { fontSize: '32px', fill: '#000', fontStyle: 'bold' }).setOrigin(0.5);
        
        btn.on('pointerdown', () => {
            this.tweens.add({
                targets: [btn, text],
                scaleX: 0.9,
                scaleY: 0.9,
                yoyo: true,
                duration: 100,
                onComplete: () => {
                    btn.destroy();
                    text.destroy();
                    if (this.gameScene) {
                        this.gameScene.startGame();
                        // Show FIGHT text
                        const fightText = this.add.text(x, y, 'FIGHT!', { fontSize: '64px', fill: '#ff0000', fontStyle: 'bold' }).setOrigin(0.5);
                        this.tweens.add({
                            targets: fightText,
                            alpha: 0,
                            scaleX: 2,
                            scaleY: 2,
                            duration: 1000,
                            onComplete: () => fightText.destroy()
                        });
                    }
                }
            });
        });
    }

    createTouchControls() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // Joystick Base
        this.joyBase = this.add.circle(100, height - 100, 50, 0x888888, 0.5).setInteractive();
        this.joyStick = this.add.circle(100, height - 100, 25, 0xcccccc, 0.8);
        
        // Joystick Logic
        this.input.setDraggable(this.joyStick);
        this.input.on('drag', (pointer, gameObject, dragX, dragY) => {
            if (gameObject === this.joyStick) {
                const dist = Phaser.Math.Distance.Between(this.joyBase.x, this.joyBase.y, dragX, dragY);
                const angle = Phaser.Math.Angle.Between(this.joyBase.x, this.joyBase.y, dragX, dragY);
                
                const maxDist = 50;
                const clampDist = Math.min(dist, maxDist);
                
                gameObject.x = this.joyBase.x + Math.cos(angle) * clampDist;
                gameObject.y = this.joyBase.y + Math.sin(angle) * clampDist;

                // Send input to player
                if (this.player) {
                    const dirX = (gameObject.x - this.joyBase.x) / maxDist;
                    this.player.setJoystickInput(dirX);
                }
            }
        });

        this.input.on('dragend', (pointer, gameObject) => {
            if (gameObject === this.joyStick) {
                gameObject.x = this.joyBase.x;
                gameObject.y = this.joyBase.y;
                if (this.player) this.player.setJoystickInput(0);
            }
        });

        // Action Buttons
        this.createButton(width - 100, height - 150, 'Jump', 0x00ff00, () => this.player && this.player.jump());
        this.createButton(width - 200, height - 100, 'Attack', 0xff0000, () => this.player && this.player.attack());
        this.createButton(width - 100, height - 50, 'Shield', 0x0000ff, () => this.player && this.player.shield());
    }

    createButton(x, y, text, color, callback) {
        const btn = this.add.circle(x, y, 40, color, 0.5).setInteractive();
        this.add.text(x - 20, y - 10, text, { fontSize: '14px', fill: '#fff' });
        
        btn.on('pointerdown', () => {
            this.tweens.add({
                targets: btn,
                scaleX: 0.8,
                scaleY: 0.8,
                yoyo: true,
                duration: 50
            });
            callback();
        });
    }
}
