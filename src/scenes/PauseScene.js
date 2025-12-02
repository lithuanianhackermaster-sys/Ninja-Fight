import Phaser from 'phaser';

export default class PauseScene extends Phaser.Scene {
    constructor() {
        super('PauseScene');
    }

    create() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // Semi-transparent background
        this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.7);

        // Title
        this.add.text(width / 2, height / 2 - 100, 'PAUSED', {
            fontSize: '48px',
            fill: '#fff',
            fontFamily: '"Press Start 2P"'
        }).setOrigin(0.5);

        // Resume Button
        this.createButton(width / 2, height / 2, 'RESUME', () => {
            this.scene.resume('GameScene');
            this.scene.stop();
        });

        // Leave Button
        this.createButton(width / 2, height / 2 + 80, 'LEAVE', () => {
            this.scene.stop('GameScene');
            this.scene.stop('UIScene');
            this.scene.start('MenuScene');
        });

        // Input to resume (ESC)
        this.input.keyboard.on('keydown-ESC', () => {
            this.scene.resume('GameScene');
            this.scene.stop();
        });
        
        // Controller Resume (Start/Options button usually index 9 or similar, mapping varies)
        this.input.gamepad.once('connected', (pad) => {
            pad.on('down', (index) => {
                if (index === 9) { // Start button often
                     this.scene.resume('GameScene');
                     this.scene.stop();
                }
            });
        });
    }

    createButton(x, y, text, callback) {
        const container = this.add.container(x, y);
        
        const bg = this.add.rectangle(0, 0, 200, 50, 0x444444)
            .setStrokeStyle(2, 0xffffff)
            .setInteractive({ useHandCursor: true });
            
        const label = this.add.text(0, 0, text, {
            fontSize: '20px',
            fill: '#fff',
            fontFamily: '"Press Start 2P"'
        }).setOrigin(0.5);

        container.add([bg, label]);

        bg.on('pointerover', () => bg.setFillStyle(0x666666));
        bg.on('pointerout', () => bg.setFillStyle(0x444444));
        bg.on('pointerdown', callback);
    }
}
