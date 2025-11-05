/**
 * Space Invaders - Minimal Implementation
 * Pure vanilla JavaScript game using HTML5 Canvas API
 */

// ============================================================================
// GAME CONFIGURATION
// ============================================================================

const CONFIG = {
    CANVAS_WIDTH: 800,
    CANVAS_HEIGHT: 600,
    PLAYER_SPEED: 5,
    PLAYER_WIDTH: 40,
    PLAYER_HEIGHT: 20,
    BULLET_SPEED: 7,
    BULLET_WIDTH: 4,
    BULLET_HEIGHT: 10,
    ENEMY_ROWS: 5,
    ENEMY_COLS: 10,
    ENEMY_WIDTH: 40,
    ENEMY_HEIGHT: 30,
    ENEMY_SPEED: 1,
    ENEMY_STEP_DOWN: 30,
    ENEMY_SHOOT_PROBABILITY: 0.001, // Probability per frame for each enemy to shoot
    INITIAL_LIVES: 5
};

// ============================================================================
// GAME STATE
// ============================================================================

const GameState = {
    MENU: 'MENU',
    PLAYING: 'PLAYING',
    GAME_OVER: 'GAME_OVER'
};

let gameState = GameState.MENU;
let score = 0;
let lives = CONFIG.INITIAL_LIVES;
let animationId = null;

// ============================================================================
// CANVAS SETUP
// ============================================================================

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// ============================================================================
// ENTITY CLASSES
// ============================================================================

/**
 * Player class - Represents the player's ship
 */
class Player {
    constructor() {
        this.x = CONFIG.CANVAS_WIDTH / 2 - CONFIG.PLAYER_WIDTH / 2;
        this.y = 50; // Player at top
        this.width = CONFIG.PLAYER_WIDTH;
        this.height = CONFIG.PLAYER_HEIGHT;
        this.speed = CONFIG.PLAYER_SPEED;
    }

    /**
     * Move player left
     */
    moveLeft() {
        if (this.x > 0) {
            this.x -= this.speed;
        }
    }

    /**
     * Move player right
     */
    moveRight() {
        if (this.x < CONFIG.CANVAS_WIDTH - this.width) {
            this.x += this.speed;
        }
    }

    /**
     * Draw the player ship as a simple rectangle
     */
    draw() {
        ctx.fillStyle = '#00ff00'; // Green - vintage color
        ctx.fillRect(this.x, this.y, this.width, this.height);
        // Add a simple triangle pointing down (ship at top shooting downward)
        ctx.beginPath();
        ctx.moveTo(this.x + this.width / 2, this.y + this.height);
        ctx.lineTo(this.x, this.y);
        ctx.lineTo(this.x + this.width, this.y);
        ctx.closePath();
        ctx.fill();
    }

    /**
     * Get bounding box for collision detection
     */
    getBounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }
}

/**
 * Enemy class - Represents an enemy invader
 */
class Enemy {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = CONFIG.ENEMY_WIDTH;
        this.height = CONFIG.ENEMY_HEIGHT;
        this.alive = true;
    }

    /**
     * Draw the enemy as a simple rectangle
     */
    draw() {
        if (!this.alive) return;
        
        ctx.fillStyle = '#00ffff'; // Cyan - vintage color
        ctx.fillRect(this.x, this.y, this.width, this.height);
        // Add simple details
        ctx.fillStyle = '#ff00ff'; // Magenta accents
        ctx.fillRect(this.x + 5, this.y + 5, this.width - 10, 5);
        ctx.fillRect(this.x + 5, this.y + this.height - 10, this.width - 10, 5);
    }

    /**
     * Move enemy horizontally
     */
    move(deltaX) {
        this.x += deltaX;
    }

    /**
     * Move enemy down
     */
    moveDown() {
        this.y += CONFIG.ENEMY_STEP_DOWN;
    }

    /**
     * Move enemy up
     */
    moveUp() {
        this.y -= CONFIG.ENEMY_STEP_DOWN;
    }

    /**
     * Get bounding box for collision detection
     */
    getBounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }
}

/**
 * Bullet class - Represents a bullet/projectile
 */
class Bullet {
    constructor(x, y, direction) {
        this.x = x;
        this.y = y;
        this.width = CONFIG.BULLET_WIDTH;
        this.height = CONFIG.BULLET_HEIGHT;
        this.speed = CONFIG.BULLET_SPEED;
        this.direction = direction; // -1 for down (player at top), 1 for up (enemy at bottom) - with inverted update logic
        this.active = true;
    }

    /**
     * Update bullet position
     */
    update() {
        this.y -= this.speed * this.direction;
        
        // Deactivate if out of bounds
        if (this.y < 0 || this.y > CONFIG.CANVAS_HEIGHT) {
            this.active = false;
        }
    }

    /**
     * Draw the bullet
     */
    draw() {
        if (!this.active) return;
        
        ctx.fillStyle = this.direction === -1 ? '#ffff00' : '#ff0000'; // Yellow for player (down), red for enemy (up)
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }

    /**
     * Get bounding box for collision detection
     */
    getBounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }
}

// ============================================================================
// GAME ENTITIES
// ============================================================================

let player = null;
let enemies = [];
let playerBullets = [];
let enemyBullets = [];
let enemyDirection = 1; // 1 for right, -1 for left
let enemyMoveTimer = 0;
let enemyMoveInterval = 60; // Frames between enemy movements

// ============================================================================
// COLLISION DETECTION
// ============================================================================

/**
 * AABB (Axis-Aligned Bounding Box) collision detection
 * Checks if two rectangles overlap
 */
function checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

/**
 * Check collisions between player bullets and enemies
 */
function checkBulletEnemyCollisions() {
    for (let i = playerBullets.length - 1; i >= 0; i--) {
        const bullet = playerBullets[i];
        if (!bullet.active) continue;

        for (let j = 0; j < enemies.length; j++) {
            const enemy = enemies[j];
            if (!enemy.alive) continue;

            if (checkCollision(bullet.getBounds(), enemy.getBounds())) {
                // Hit!
                bullet.active = false;
                enemy.alive = false;
                score += 10;
                updateScore();
                break;
            }
        }
    }
}

/**
 * Check collisions between enemy bullets and player
 */
function checkBulletPlayerCollisions() {
    for (let i = enemyBullets.length - 1; i >= 0; i--) {
        const bullet = enemyBullets[i];
        if (!bullet.active) continue;

        if (checkCollision(bullet.getBounds(), player.getBounds())) {
            // Hit player!
            bullet.active = false;
            lives--;
            updateLives();
            
            if (lives <= 0) {
                gameOver();
            }
            break;
        }
    }
}

// ============================================================================
// ENEMY MANAGEMENT
// ============================================================================

/**
 * Create initial wave of enemies
 */
function createEnemyWave() {
    enemies = [];
    const startX = 100;
    const startY = CONFIG.CANVAS_HEIGHT - 200; // Enemies at bottom
    const spacing = 60;

    for (let row = 0; row < CONFIG.ENEMY_ROWS; row++) {
        for (let col = 0; col < CONFIG.ENEMY_COLS; col++) {
            const x = startX + col * spacing;
            const y = startY + row * (CONFIG.ENEMY_HEIGHT + 10);
            enemies.push(new Enemy(x, y));
        }
    }
}

/**
 * Update enemy movement pattern
 * Enemies move side-to-side and step down when hitting edges
 */
function updateEnemies() {
    enemyMoveTimer++;
    
    if (enemyMoveTimer >= enemyMoveInterval) {
        enemyMoveTimer = 0;
        
        // Check if any enemy hit the edge
        let hitEdge = false;
        for (const enemy of enemies) {
            if (!enemy.alive) continue;
            
            if ((enemy.x <= 0 && enemyDirection === -1) ||
                (enemy.x + enemy.width >= CONFIG.CANVAS_WIDTH && enemyDirection === 1)) {
                hitEdge = true;
                break;
            }
        }

        if (hitEdge) {
            // Reverse direction and step up (toward player at top)
            enemyDirection *= -1;
            for (const enemy of enemies) {
                if (enemy.alive) {
                    enemy.moveUp(); // Move up toward player
                    // Check if enemies reached player
                    if (enemy.y <= player.y + player.height) {
                        gameOver();
                        return;
                    }
                }
            }
        } else {
            // Move all enemies
            for (const enemy of enemies) {
                if (enemy.alive) {
                    enemy.move(CONFIG.ENEMY_SPEED * enemyDirection);
                }
            }
        }
    }
}

/**
 * Handle enemy shooting - enemies randomly shoot
 */
function handleEnemyShooting() {
    for (const enemy of enemies) {
        if (!enemy.alive) continue;
        
        // Random chance to shoot
        if (Math.random() < CONFIG.ENEMY_SHOOT_PROBABILITY) {
            const bulletX = enemy.x + enemy.width / 2 - CONFIG.BULLET_WIDTH / 2;
            const bulletY = enemy.y;
            enemyBullets.push(new Bullet(bulletX, bulletY, 1)); // 1 moves up (with inverted update)
        }
    }
}

/**
 * Check if all enemies are defeated
 */
function checkAllEnemiesDefeated() {
    return enemies.every(enemy => !enemy.alive);
}

// ============================================================================
// INPUT HANDLING
// ============================================================================

const keys = {};

window.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    
    if (e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        
        if (gameState === GameState.MENU) {
            startGame();
        } else if (gameState === GameState.GAME_OVER) {
            restartGame();
        } else if (gameState === GameState.PLAYING) {
            // Player shooting
            if (playerBullets.length < 3) { // Limit bullets on screen
                const bulletX = player.x + player.width / 2 - CONFIG.BULLET_WIDTH / 2;
                const bulletY = player.y + player.height;
                playerBullets.push(new Bullet(bulletX, bulletY, -1)); // -1 moves down (with inverted update)
            }
        }
    }
});

window.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

/**
 * Handle player movement input
 */
function handlePlayerInput() {
    if (keys['ArrowLeft'] || keys['a'] || keys['A']) {
        player.moveLeft();
    }
    if (keys['ArrowRight'] || keys['d'] || keys['D']) {
        player.moveRight();
    }
}

// ============================================================================
// GAME LOOP
// ============================================================================

/**
 * Main game loop - called every frame
 */
function gameLoop() {
    // Clear canvas
    ctx.fillStyle = '#000000'; // Black background
    ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

    if (gameState === GameState.PLAYING) {
        // Handle input
        handlePlayerInput();

        // Update enemies
        updateEnemies();
        handleEnemyShooting();

        // Update bullets
        playerBullets.forEach(bullet => bullet.update());
        enemyBullets.forEach(bullet => bullet.update());

        // Remove inactive bullets
        playerBullets = playerBullets.filter(bullet => bullet.active);
        enemyBullets = enemyBullets.filter(bullet => bullet.active);

        // Check collisions
        checkBulletEnemyCollisions();
        checkBulletPlayerCollisions();

        // Check win condition
        if (checkAllEnemiesDefeated()) {
            // Create new wave (optional - for now, just game over)
            gameOver();
            return;
        }

        // Draw everything
        player.draw();
        enemies.forEach(enemy => enemy.draw());
        playerBullets.forEach(bullet => bullet.draw());
        enemyBullets.forEach(bullet => bullet.draw());
    }

    // Continue loop
    animationId = requestAnimationFrame(gameLoop);
}

// ============================================================================
// GAME STATE MANAGEMENT
// ============================================================================

/**
 * Start the game
 */
function startGame() {
    gameState = GameState.PLAYING;
    document.getElementById('menuScreen').classList.add('hidden');
    gameLoop();
}

/**
 * Game over
 */
function gameOver() {
    gameState = GameState.GAME_OVER;
    document.getElementById('finalScore').textContent = score;
    document.getElementById('gameOverScreen').classList.remove('hidden');
    if (animationId) {
        cancelAnimationFrame(animationId);
    }
}

/**
 * Restart the game
 */
function restartGame() {
    gameState = GameState.MENU;
    score = 0;
    lives = CONFIG.INITIAL_LIVES;
    playerBullets = [];
    enemyBullets = [];
    enemyDirection = 1;
    enemyMoveTimer = 0;
    
    updateScore();
    updateLives();
    
    document.getElementById('gameOverScreen').classList.add('hidden');
    document.getElementById('menuScreen').classList.remove('hidden');
    
    // Reinitialize game
    player = new Player();
    createEnemyWave();
}

// ============================================================================
// UI UPDATES
// ============================================================================

function updateScore() {
    document.getElementById('score').textContent = score;
}

function updateLives() {
    document.getElementById('lives').textContent = lives;
}

// ============================================================================
// INITIALIZATION
// ============================================================================

/**
 * Initialize the game
 */
function init() {
    player = new Player();
    createEnemyWave();
    updateScore();
    updateLives();
}

// Start when page loads
init();
