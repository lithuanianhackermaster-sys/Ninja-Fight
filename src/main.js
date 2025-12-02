import Phaser from 'phaser';
import BootScene from './scenes/BootScene';
import { MenuScene } from './scenes/MenuScene';
import GameScene from './scenes/GameScene';
import UIScene from './scenes/UIScene';
import PauseScene from './scenes/PauseScene';
import WinScene from './scenes/WinScene';

const config = {
    type: Phaser.AUTO,
    width: window.innerWidth,
    height: window.innerHeight,
    parent: 'app',
    input: {
        gamepad: true
    },
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 600 }, // Increased gravity for better feel
            debug: false
        }
    },
    scene: [BootScene, MenuScene, GameScene, UIScene, PauseScene, WinScene]
};

const game = new Phaser.Game(config);

window.addEventListener('resize', () => {
    game.scale.resize(window.innerWidth, window.innerHeight);
});
