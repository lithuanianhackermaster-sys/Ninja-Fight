import Phaser from 'phaser';

export default class WinScene extends Phaser.Scene {
    constructor() {
        super('WinScene');
    }

    init(data) {
        this.winner = data.winner; // Player index (0 or 1)
        this.scores = data.scores;
        this.mode = data.mode;
        this.playerColor = data.playerColor;
        this.level = data.level;
        this.winnerColor = data.winnerColor;
    }

    create() {
        const width = this.cameras.main.width;
        const height = this.cameras.main.height;

        // Background (Semi-transparent black over the game, but since we switched scenes, it's just black)
        // Actually, to keep the game visible, we would need to run this in parallel, but let's just do a solid background for stability.
        this.add.rectangle(0, 0, width, height, 0x000000, 1).setOrigin(0);

        // Text
        const winText = `PLAYER ${this.winner + 1} WINS!`;
        this.add.text(width / 2, height / 2 - 50, winText, {
            fontSize: '64px',
            fill: `#${this.winnerColor}`,
            fontStyle: 'bold',
            stroke: '#ffffff',
            strokeThickness: 6
        }).setOrigin(0.5);

        this.add.text(width / 2, height / 2 + 50, `Score: ${this.scores.p1} - ${this.scores.p2}`, {
            fontSize: '32px',
            fill: '#ffffff'
        }).setOrigin(0.5);
        
        this.add.text(width / 2, height / 2 + 100, `Next Level: ${this.level + 1}`, {
            fontSize: '24px',
            fill: '#cccccc'
        }).setOrigin(0.5);

        // Restart after 3 seconds
        this.time.delayedCall(3000, () => {
            this.scene.start('GameScene', {
                playerColor: this.playerColor,
                mode: this.mode,
                scores: this.scores,
                level: this.level + 1
            });
        });
    }
}
