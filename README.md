# Ninja Fight

A 2D multiplayer ninja fighting game built with Phaser 3 and Vite.

## Features
- **Multiplayer Support**: Supports up to 4 players via controllers and touch controls for mobile.
- **Customization**: Choose your ninja's color in the intro screen.
- **Random Maps**: Fight in a randomly generated arena.
- **Combat**: Triple jump, attack, shield, and collect weapons.
- **Inventory**: Manage your collected items (6 slots on PC, 1 on mobile/controller).

## Controls

### Keyboard
- **WASD / Arrows**: Move
- **Space / W / Up**: Jump (Triple Jump available)
- **Shift**: Attack (Placeholder)

### Touch (Mobile)
- **Joystick**: Move
- **Buttons**: Jump, Attack, Shield

### Controller
- **Left Stick**: Move
- **A Button**: Jump
- **X/B Button**: Attack (Placeholder)

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the development server:
   ```bash
   npm run dev
   ```

3. Open the game in your browser (usually `http://localhost:5173`).

## Development
- `src/scenes/`: Contains game scenes (Boot, Menu, Game, UI).
- `src/objects/`: Contains game objects like the Ninja class.
- `src/main.js`: Entry point and game configuration.
