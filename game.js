// Canvas setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
canvas.width = 800;
canvas.height = 600;

// Game constants
const GAME_DURATION = 60; // seconds
const PLAYER_RADIUS = 25;
const PLAYER_SPEED = 3;
const ROTATION_SPEED = 0.05;
const LEAF_RADIUS = 25;
const LEAF_COUNT = 50;
const CONE_LENGTH = 100;
const CONE_ANGLE = Math.PI / 4; // 45 degrees
const LEAF_PUSH_FORCE = 2;
const PLAYER_MASS = 100;
const LEAF_MASS = 1;

// Load images
const player1Image = new Image();
player1Image.src = 'assets/images/playeroneblower.png';
const player2Image = new Image();
player2Image.src = 'assets/images/playertwoblower.png';
const leafImage = new Image();
leafImage.src = 'assets/images/leaf.png';
const backgroundImage = new Image();
backgroundImage.src = 'assets/images/background.png';
const logoImage = new Image();
logoImage.src = 'assets/images/logo.png';

// Load sounds
const tickSound = new Audio('assets/sounds/tick.mp3');
tickSound.volume = 1.0;
const whistleSound = new Audio('assets/sounds/whistle.mp3');
const blowerSound = new Audio('assets/sounds/blower.mp3');
blowerSound.loop = true;
const menuMusic = new Audio('assets/sounds/menumusic.mp3');
menuMusic.loop = true;
const roundMusic = new Audio('assets/sounds/roundmusic2.mp3');
roundMusic.loop = true;
const playerOneWinsMusic = new Audio('assets/sounds/playeronewins.mp3');
const playerTwoWinsMusic = new Audio('assets/sounds/playertwowins.mp3');
const tieMusic = new Audio('assets/sounds/tiemusic.mp3');

// Game state
let gameState = 'title'; // 'title', 'playing', or 'ended'
let gameTime = GAME_DURATION;
let lastTime = Date.now();
let lastTickTime = 0;

// Elastic collision between two circles
function handleElasticCollision(obj1, obj2) {
    const dx = obj2.x - obj1.x;
    const dy = obj2.y - obj1.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const minDistance = obj1.radius + obj2.radius;

    if (distance < minDistance && distance > 0) {
        // Normalize collision vector
        const nx = dx / distance;
        const ny = dy / distance;

        // Relative velocity
        const dvx = obj1.vx - obj2.vx;
        const dvy = obj1.vy - obj2.vy;

        // Relative velocity in collision normal direction
        const dvn = dvx * nx + dvy * ny;

        // Do not resolve if objects are separating
        if (dvn < 0) return;

        // Calculate impulse scalar for elastic collision
        const impulse = (2 * dvn) / (obj1.mass + obj2.mass);

        // Apply impulse
        obj1.vx -= impulse * obj2.mass * nx;
        obj1.vy -= impulse * obj2.mass * ny;
        obj2.vx += impulse * obj1.mass * nx;
        obj2.vy += impulse * obj1.mass * ny;

        // Separate overlapping objects
        const overlap = minDistance - distance;
        const separationRatio = overlap / (obj1.mass + obj2.mass);
        obj1.x -= nx * separationRatio * obj2.mass;
        obj1.y -= ny * separationRatio * obj2.mass;
        obj2.x += nx * separationRatio * obj1.mass;
        obj2.y += ny * separationRatio * obj1.mass;
    }
}

// Player class
class Player {
    constructor(x, y, color, moveKey, image) {
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.color = color;
        this.moveKey = moveKey;
        this.image = image;
        this.angle = 0;
        this.radius = PLAYER_RADIUS;
        this.mass = PLAYER_MASS;
        this.isMoving = false;
    }

    update(otherPlayer) {
        // Rotate only when not moving
        if (!this.isMoving) {
            this.angle += ROTATION_SPEED;
            if (this.angle > Math.PI * 2) {
                this.angle -= Math.PI * 2;
            }
        }

        // Move forward if key is pressed (direct movement, no velocity)
        if (this.isMoving) {
            this.x += Math.cos(this.angle) * PLAYER_SPEED;
            this.y += Math.sin(this.angle) * PLAYER_SPEED;
        }

        // Wall collision
        if (this.x - this.radius < 0) {
            this.x = this.radius;
        }
        if (this.x + this.radius > canvas.width) {
            this.x = canvas.width - this.radius;
        }
        if (this.y - this.radius < 0) {
            this.y = this.radius;
        }
        if (this.y + this.radius > canvas.height) {
            this.y = canvas.height - this.radius;
        }
    }

    draw() {
        ctx.save();

        // Translate to player position and rotate
        // Add 270 degrees (-Math.PI/2) so bottom of sprite faces the angle direction
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle - Math.PI / 2);

        // Draw player image (centered, size = diameter)
        const size = this.radius * 2;
        ctx.drawImage(this.image, -this.radius, -this.radius, size, size);

        ctx.restore();

        // Draw air cone when moving
        if (this.isMoving) {
            ctx.fillStyle = this.color === '#3498db' ? 'rgba(52, 152, 219, 0.3)' : 'rgba(231, 76, 60, 0.3)';
            ctx.beginPath();
            ctx.moveTo(this.x, this.y);
            ctx.arc(
                this.x,
                this.y,
                CONE_LENGTH,
                this.angle - CONE_ANGLE / 2,
                this.angle + CONE_ANGLE / 2
            );
            ctx.closePath();
            ctx.fill();
        }
    }

    isLeafInCone(leaf) {
        if (!this.isMoving) return false;

        const dx = leaf.x - this.x;
        const dy = leaf.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance > CONE_LENGTH || distance < this.radius) return false;

        const angleToLeaf = Math.atan2(dy, dx);
        let angleDiff = angleToLeaf - this.angle;

        // Normalize angle difference to [-PI, PI]
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

        return Math.abs(angleDiff) <= CONE_ANGLE / 2;
    }
}

// Leaf class
class Leaf {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = LEAF_RADIUS;
        this.mass = LEAF_MASS;
        this.vx = 0;
        this.vy = 0;
    }

    update() {
        // Apply velocity
        this.x += this.vx;
        this.y += this.vy;

        // Apply friction
        this.vx *= 0.95;
        this.vy *= 0.95;

        // Wall collision
        if (this.x - this.radius < 0) {
            this.x = this.radius;
            this.vx = 0;
        }
        if (this.x + this.radius > canvas.width) {
            this.x = canvas.width - this.radius;
            this.vx = 0;
        }
        if (this.y - this.radius < 0) {
            this.y = this.radius;
            this.vy = 0;
        }
        if (this.y + this.radius > canvas.height) {
            this.y = canvas.height - this.radius;
            this.vy = 0;
        }
    }

    draw() {
        const size = this.radius * 2;
        ctx.drawImage(leafImage, this.x - this.radius, this.y - this.radius, size, size);
    }

    getSide() {
        return this.x < canvas.width / 2 ? 'left' : 'right';
    }
}

// Initialize players
const player1 = new Player(150, canvas.height / 2, '#3498db', ' ', player1Image); // Space bar
const player2 = new Player(650, canvas.height / 2, '#e74c3c', 'Enter', player2Image);

// Initialize leaves
const leaves = [];
for (let i = 0; i < LEAF_COUNT; i++) {
    const x = Math.random() * (canvas.width - 40) + 20;
    const y = Math.random() * (canvas.height - 40) + 20;
    leaves.push(new Leaf(x, y));
}

// Input handling
const keys = {};

document.addEventListener('keydown', (e) => {
    keys[e.key] = true;

    // Start menu music on first interaction if it hasn't started
    if (gameState === 'title' && menuMusic.paused) {
        menuMusic.play().catch(err => {});
    }

    // Start game from title screen
    if (gameState === 'title' && e.key === ' ') {
        e.preventDefault();
        gameState = 'playing';
        lastTime = Date.now();

        // Stop menu music and start round music
        menuMusic.pause();
        menuMusic.currentTime = 0;
        roundMusic.play().catch(e => {});

        return;
    }

    if (gameState === 'playing') {
        if (e.key === ' ') {
            e.preventDefault();
            player1.isMoving = true;
        }
        if (e.key === 'Enter') {
            e.preventDefault();
            player2.isMoving = true;
        }
    }
});

document.addEventListener('keyup', (e) => {
    keys[e.key] = false;

    if (e.key === ' ') {
        player1.isMoving = false;
    }
    if (e.key === 'Enter') {
        player2.isMoving = false;
    }
});

// Leaf physics - push leaves in cone
function applyLeafPhysics() {
    leaves.forEach(leaf => {
        // Check Player 1's cone
        if (player1.isLeafInCone(leaf)) {
            const angle = player1.angle;
            leaf.vx += Math.cos(angle) * LEAF_PUSH_FORCE;
            leaf.vy += Math.sin(angle) * LEAF_PUSH_FORCE;
        }

        // Check Player 2's cone
        if (player2.isLeafInCone(leaf)) {
            const angle = player2.angle;
            leaf.vx += Math.cos(angle) * LEAF_PUSH_FORCE;
            leaf.vy += Math.sin(angle) * LEAF_PUSH_FORCE;
        }
    });
}

// Count leaves on each side
function countLeaves() {
    let leftCount = 0;
    let rightCount = 0;

    leaves.forEach(leaf => {
        if (leaf.getSide() === 'left') {
            leftCount++;
        } else {
            rightCount++;
        }
    });

    return { left: leftCount, right: rightCount };
}

// Update HUD
function updateHUD() {
    const counts = countLeaves();
    document.getElementById('p1-leaves').textContent = counts.left;
    document.getElementById('p2-leaves').textContent = counts.right;
    document.getElementById('timer').textContent = Math.ceil(gameTime);
}

// Game over
function endGame() {
    gameState = 'ended';

    // Play whistle sound
    whistleSound.play().catch(e => {});

    // Stop round music and blower sound
    roundMusic.pause();
    roundMusic.currentTime = 0;
    blowerSound.pause();
    blowerSound.currentTime = 0;

    const counts = countLeaves();
    const endScreen = document.getElementById('end-screen');
    const winnerText = document.getElementById('winner-text');
    const finalScore = document.getElementById('final-score');

    if (counts.left < counts.right) {
        winnerText.textContent = 'Player 1 Wins!';
        winnerText.style.color = '#3498db';
        playerOneWinsMusic.play().catch(e => {});
    } else if (counts.right < counts.left) {
        winnerText.textContent = 'Player 2 Wins!';
        winnerText.style.color = '#e74c3c';
        playerTwoWinsMusic.play().catch(e => {});
    } else {
        winnerText.textContent = "It's a Draw!";
        winnerText.style.color = '#f1c40f';
        tieMusic.play().catch(e => {});
    }

    finalScore.textContent = `Player 1: ${counts.left} leaves | Player 2: ${counts.right} leaves`;
    endScreen.classList.remove('hidden');
}

// Restart game
document.getElementById('restart-btn').addEventListener('click', () => {
    location.reload();
});

// Draw title screen
function drawTitleScreen() {
    // Draw background
    ctx.drawImage(backgroundImage, 0, 0, canvas.width, canvas.height);

    // Draw logo (centered, scaled appropriately)
    const logoWidth = 400;
    const logoHeight = (logoImage.height / logoImage.width) * logoWidth;
    ctx.drawImage(logoImage, (canvas.width - logoWidth) / 2, 20, logoWidth, logoHeight);

    // Instructions
    ctx.fillStyle = '#ecf0f1';
    ctx.font = '24px Arial';
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 3;

    ctx.strokeText('Blow leaves to your opponent\'s side!', canvas.width / 2, canvas.height / 2 + 140);
    ctx.fillText('Blow leaves to your opponent\'s side!', canvas.width / 2, canvas.height / 2 + 140);

    ctx.strokeText('Player 1 (Blue): SPACE to move', canvas.width / 2, canvas.height / 2 + 180);
    ctx.fillText('Player 1 (Blue): SPACE to move', canvas.width / 2, canvas.height / 2 + 180);

    ctx.strokeText('Player 2 (Red): ENTER to move', canvas.width / 2, canvas.height / 2 + 215);
    ctx.fillText('Player 2 (Red): ENTER to move', canvas.width / 2, canvas.height / 2 + 215);

    // Start prompt (with blinking effect)
    const blinkAlpha = Math.abs(Math.sin(Date.now() / 500));
    ctx.fillStyle = `rgba(46, 204, 113, ${blinkAlpha})`;
    ctx.font = 'bold 32px Arial';
    ctx.strokeText('Press SPACE to start!', canvas.width / 2, canvas.height / 2 + 280);
    ctx.fillText('Press SPACE to start!', canvas.width / 2, canvas.height / 2 + 280);
}

// Draw background
function drawBackground() {
    // Draw background image
    ctx.drawImage(backgroundImage, 0, 0, canvas.width, canvas.height);

    // Draw center divider
    ctx.strokeStyle = '#ecf0f1';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 5]);
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);
}

// Game loop
function gameLoop() {
    if (gameState === 'playing') {
        // Update timer
        const currentTime = Date.now();
        const deltaTime = (currentTime - lastTime) / 1000;
        lastTime = currentTime;
        gameTime -= deltaTime;

        if (gameTime <= 0) {
            gameTime = 0;
            endGame();
        }

        // Play tick sound based on remaining time
        const currentGameTime = Date.now();
        let tickInterval;
        if (gameTime > 30) {
            // Above 30s: no ticking
            tickInterval = Infinity;
        } else if (gameTime > 10) {
            // 30s to 10s: once per second
            tickInterval = 1000;
        } else {
            // 10s to 0s: smoothly ramp from 500ms to 300ms
            const timeInRange = gameTime; // 0 to 10
            const progress = 1 - (timeInRange / 10); // 0 at 10s, 1 at 0s
            tickInterval = 500 - (progress * 200); // 500ms to 300ms
        }

        if (currentGameTime - lastTickTime >= tickInterval) {
            tickSound.currentTime = 0;
            tickSound.play().catch(e => {}); // Ignore errors if sound can't play
            lastTickTime = currentGameTime;
        }

        // Update game objects
        player1.update(player2);
        player2.update(player1);
        applyLeafPhysics();
        leaves.forEach(leaf => leaf.update());

        // Play/stop blower sound based on player movement (only during gameplay)
        if (gameState === 'playing') {
            if (player1.isMoving || player2.isMoving) {
                if (blowerSound.paused) {
                    blowerSound.play().catch(e => {});
                }
            } else {
                if (!blowerSound.paused) {
                    blowerSound.pause();
                    blowerSound.currentTime = 0;
                }
            }
        }

        // Handle collisions (only player-to-player and leaf-to-leaf)
        handleElasticCollision(player1, player2);
        // Leaf-to-leaf collisions
        for (let i = 0; i < leaves.length; i++) {
            for (let j = i + 1; j < leaves.length; j++) {
                handleElasticCollision(leaves[i], leaves[j]);
            }
        }

        // Update HUD
        updateHUD();
    }

    // Draw everything
    if (gameState === 'title') {
        drawTitleScreen();
    } else {
        drawBackground();
        leaves.forEach(leaf => leaf.draw());
        player1.draw();
        player2.draw();
    }

    requestAnimationFrame(gameLoop);
}

// Start game
gameLoop();

// Start menu music (requires user interaction in some browsers)
// Try to play, but will likely need the user to press space first
menuMusic.play().catch(e => {
    // If autoplay is blocked, music will start when user presses space
    console.log('Menu music autoplay blocked, will start on user interaction');
});
