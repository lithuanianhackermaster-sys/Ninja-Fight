import Phaser from 'phaser';

export class MenuScene extends Phaser.Scene {
    constructor() {
        super('MenuScene');
    }

    create() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // Title
        this.add.text(width / 2, 100, 'NINJA FIGHT', { 
            fontSize: '64px', 
            fill: '#ff0000',
            fontFamily: '"Press Start 2P"',
            stroke: '#ffffff',
            strokeThickness: 6
        }).setOrigin(0.5);

        this.add.text(width / 2, 180, 'Select Mode', { 
            fontSize: '24px', 
            fill: '#ffffff',
            fontFamily: '"Press Start 2P"'
        }).setOrigin(0.5);

        // Buttons
        const modes = [
            { text: 'Computer Version', mode: 'computer' },
            { text: 'Phone Version', mode: 'phone' },
            { text: 'Controller Version', mode: 'controller' },
            { text: 'Bot Computer', mode: 'bot' }, // Fixed: was 'bot-computer'
            { text: 'Bot Mobile', mode: 'bot-phone' },
            { text: 'Bot Controller', mode: 'bot-controller' }
        ];

        let startY = 250;
        modes.forEach((m, index) => {
            this.createButton(width / 2, startY + (index * 60), m.text, () => this.startGame(m.mode));
        });

        // Space Key to start (Default to Computer)
        this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    }

    update() {
        if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
            this.startGame('computer');
        }
    }

    createButton(x, y, text, callback) {
        const container = this.add.container(x, y);

        const bg = this.add.rectangle(0, 0, 400, 50, 0x333333)
            .setStrokeStyle(2, 0xffffff)
            .setInteractive({ useHandCursor: true });

        const label = this.add.text(0, 0, text, { 
            fontSize: '20px', 
            fill: '#fff',
            fontFamily: '"Press Start 2P"'
        }).setOrigin(0.5);

        container.add([bg, label]);

        bg.on('pointerover', () => {
            bg.setFillStyle(0x555555);
            this.tweens.add({
                targets: container,
                scaleX: 1.1,
                scaleY: 1.1,
                duration: 100
            });
        });

        bg.on('pointerout', () => {
            bg.setFillStyle(0x333333);
            this.tweens.add({
                targets: container,
                scaleX: 1,
                scaleY: 1,
                duration: 100
            });
        });

        bg.on('pointerdown', () => {
            this.tweens.add({
                targets: container,
                scaleX: 0.9,
                scaleY: 0.9,
                yoyo: true,
                duration: 50,
                onComplete: callback
            });
        });
    }

    startGame(mode) {
        // Random Color
        const randomColor = Phaser.Math.RND.integerInRange(0, 0xffffff);
        this.scene.start('GameScene', { playerColor: randomColor, mode: mode });
    }
}
