# Product Requirements Document (PRD)
## Leaf Blower Wars - Implementation Details

### 1. Overview

**Leaf Blower Wars** is a local 2-player competitive game built with JavaScript and Canvas 2D. Players control leaf blowers and compete to blow leaves into their opponent's side of the arena within 60 seconds.

### 2. Technical Stack

- **Language:** JavaScript (Vanilla JS)
- **Graphics:** HTML5 Canvas 2D API
- **Platform:** Web browser
- **Input:** Keyboard (Space Bar and Enter)
- **Audio:** HTML5 Audio API

### 3. Game Mechanics

#### 3.1 Player Controls

**Player 1 (Blue):**
- **Rotate:** Continuous rotation when idle
- **Move Forward:** Space Bar - moves in current facing direction
- **Movement Type:** Direct constant velocity (3 pixels/frame)

**Player 2 (Red):**
- **Rotate:** Continuous rotation when idle
- **Move Forward:** Enter Key - moves in current facing direction
- **Movement Type:** Direct constant velocity (3 pixels/frame)

#### 3.2 Leaf Blower Mechanics

- **Air Cone:** Cone-shaped area projected from the front of the blower
  - Length: 100 pixels
  - Angle: 45 degrees (π/4 radians)
  - Only active while player is moving
- **Leaf Pushing:** Leaves inside the cone receive force pushing them forward
  - Push force: 2 units per frame
  - Applied as velocity to leaves

#### 3.3 Physics System

**Collision Detection:**
- **Player-to-Player:** Elastic collision with momentum conservation
  - Player mass: 100 units
  - Prevents overlap, players bounce off each other
- **Leaf-to-Leaf:** Elastic collision with momentum conservation
  - Leaf mass: 1 unit
  - Full energy and momentum conservation
- **Leaf-to-Player:** No collision (leaves pass through players)

**Movement Physics:**
- **Players:** Direct position updates, no velocity-based physics
- **Leaves:** Velocity-based with friction (0.95 damping per frame)
- **Wall Bouncing:**
  - Players: Hard stop at walls
  - Leaves: Position clamped at boundaries

#### 3.4 Arena

- **Dimensions:** 800 x 600 pixels
- **Division:** Vertical center line divides arena
  - Left half: Player 1's territory
  - Right half: Player 2's territory
- **Leaf Spawning:** 50 leaves randomly distributed across arena at start

### 4. Game Flow

#### 4.1 Title Screen

**Display:**
- Game logo (logo.png)
- Background image (background.png)
- Instructions for both players
- "Press SPACE to start" prompt (blinking effect)

**Audio:**
- Menu music (menumusic.mp3) loops continuously

**Interaction:**
- Any key press attempts to start menu music (if blocked by browser)
- Space Bar starts the game

#### 4.2 Gameplay Phase

**Duration:** 60 seconds countdown

**HUD Elements:**
- **Top Left:** Player 1 info and leaf count
- **Top Center:** Timer (large, yellow)
- **Top Right:** Player 2 info and leaf count

**Audio:**
- Round music (roundmusic2.mp3) loops during gameplay
- Tick sound (tick.mp3) with dynamic frequency:
  - 60s → 30s: Silent
  - 30s → 10s: Once per second (1000ms)
  - 10s → 0s: Accelerates from 500ms to 300ms intervals
- Blower sound (blower.mp3) plays when either player is moving

**Visual Effects:**
- Background image displayed
- Center divider line (dashed white)
- Player sprites rotate to show direction
- Air cone visualization when moving (semi-transparent overlay)
- Leaf sprites

#### 4.3 End Screen

**Trigger:** Timer reaches 0 seconds

**Victory Conditions:**
- **Player 1 Wins:** Fewer leaves on left side
- **Player 2 Wins:** Fewer leaves on right side
- **Tie:** Equal number of leaves on both sides

**Audio:**
- Whistle sound (whistle.mp3) plays once
- Victory music based on outcome:
  - Player 1 wins: playeronewins.mp3
  - Player 2 wins: playertwowins.mp3
  - Tie: tiemusic.mp3

**Display:**
- Semi-transparent overlay
- Winner announcement (color-coded)
- Final leaf counts for both sides
- "Play Again" button (reloads page)

### 5. Assets

#### 5.1 Images

**Location:** `assets/images/`

- **playeroneblower.png** - Player 1 sprite (blue blower)
- **playertwoblower.png** - Player 2 sprite (red blower)
- **leaf.png** - Leaf sprite
- **background.png** - Game arena background
- **logo.png** - Title screen logo

**Sprite Sizes:**
- Players: 50x50 pixels (radius: 25)
- Leaves: 50x50 pixels (radius: 25)
- Background: Scaled to 800x600
- Logo: Scaled to 400px width (maintains aspect ratio)

#### 5.2 Audio

**Location:** `assets/sounds/`

**Music:**
- **menumusic.mp3** - Title screen music (looped)
- **roundmusic2.mp3** - Gameplay music (looped)
- **playeronewins.mp3** - Player 1 victory music
- **playertwowins.mp3** - Player 2 victory music
- **tiemusic.mp3** - Tie game music

**Sound Effects:**
- **tick.mp3** - Timer tick (volume: 100%)
- **whistle.mp3** - End of round whistle
- **blower.mp3** - Leaf blower sound (looped while active)

### 6. Game Constants

```javascript
GAME_DURATION: 60 seconds
PLAYER_RADIUS: 25 pixels
PLAYER_SPEED: 3 pixels/frame
ROTATION_SPEED: 0.05 radians/frame
LEAF_RADIUS: 25 pixels
LEAF_COUNT: 50
CONE_LENGTH: 100 pixels
CONE_ANGLE: π/4 radians (45 degrees)
LEAF_PUSH_FORCE: 2 units
PLAYER_MASS: 100 units
LEAF_MASS: 1 unit
```

### 7. User Interface

#### 7.1 Layout

```
┌─────────────────────────────────────────┐
│  P1 Info    [TIMER: 60]      P2 Info   │
├─────────────────────────────────────────┤
│                                         │
│     [Game Arena - 800x600]              │
│                                         │
│            Left  │  Right               │
│            (P1)  │  (P2)                │
│                                         │
└─────────────────────────────────────────┘
│     Controls: Space (P1) | Enter (P2)  │
└─────────────────────────────────────────┘
```

#### 7.2 Styling

- **Font:** Arial
- **Color Scheme:**
  - Player 1: Blue (#3498db)
  - Player 2: Red (#e74c3c)
  - Timer: Yellow/Gold (#f1c40f)
  - Background: Dark blue-gray (#2c3e50)

### 8. Browser Compatibility

**Requirements:**
- HTML5 Canvas support
- HTML5 Audio support
- ES6 JavaScript support
- Keyboard event handling

**Audio Notes:**
- Some browsers block autoplay; menu music will start on first user interaction
- All audio playback wrapped in try-catch to handle permission errors

### 9. File Structure

```
leafoff/
├── index.html
├── styles.css
├── game.js
├── PRD.md (original specification)
├── IMPLEMENTATION_PRD.md (this document)
└── assets/
    ├── images/
    │   ├── playeroneblower.png
    │   ├── playertwoblower.png
    │   ├── leaf.png
    │   ├── background.png
    │   └── logo.png
    └── sounds/
        ├── tick.mp3
        ├── whistle.mp3
        ├── blower.mp3
        ├── menumusic.mp3
        ├── roundmusic2.mp3
        ├── playeronewins.mp3
        ├── playertwowins.mp3
        └── tiemusic.mp3
```

### 10. Implementation Notes

#### 10.1 Sprite Rotation

- Player sprites are rotated so the bottom of the image faces the movement direction
- Rotation offset: `angle - π/2` to align bottom of sprite with cone direction

#### 10.2 Elastic Collision Formula

For two circular objects with masses m1 and m2:

```
impulse = (2 * relative_velocity_normal) / (m1 + m2)
v1_new = v1 - impulse * m2 * collision_normal
v2_new = v2 + impulse * m1 * collision_normal
```

Objects are also separated to prevent overlap based on mass ratio.

#### 10.3 Tick Sound Acceleration

Smooth interpolation during 10s → 0s:
```
progress = 1 - (gameTime / 10)
tickInterval = 500 - (progress * 200)
```

This creates a smooth ramp from 500ms to 300ms intervals.

### 11. Known Limitations

- Single computer multiplayer only (no network play)
- No mobile/touch support
- Audio autoplay may be blocked by browser security policies
- No pause functionality
- Page reload required to restart game

### 12. Future Enhancement Opportunities

- Multiple rounds with score tracking
- Power-ups (speed boost, larger cone, leaf magnet)
- Obstacles in the arena
- Customizable game duration
- Sound volume controls
- Mobile/touch support
- Animation polish (particle effects, leaf tumbling)
- AI opponent option
- Network multiplayer
