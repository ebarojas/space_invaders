# Space Invaders - Minimal Implementation

A minimal, well-documented web-based Space Invaders game built with pure vanilla JavaScript, HTML5 Canvas API, and served via Nginx in a Docker container.

## Overview

This project implements a classic Space Invaders game with a focus on:
- **Minimal code** - Pure vanilla JavaScript, no frameworks or dependencies
- **Clear documentation** - Comprehensive comments and explanations
- **Vintage aesthetic** - Retro-inspired design with classic colors
- **Easy to understand** - Simple, straightforward code structure
- **Docker-ready** - Containerized deployment with Nginx

## Quick Start

### Prerequisites

- Docker installed on your system
- A web browser

### Running the Game

1. **Build the Docker image:**
   ```bash
   docker build -t space-invaders .
   ```

2. **Run the container:**
   ```bash
   docker run -p 8080:80 space-invaders
   ```

3. **Open your browser:**
   Navigate to `http://localhost:8080`

That's it! The game should now be running.

## Architecture

### Technology Stack

- **Frontend:** Pure HTML5, CSS3, Vanilla JavaScript
- **Rendering:** HTML5 Canvas API
- **Server:** Nginx (Alpine Linux)
- **Containerization:** Docker

### File Structure

```
/
├── index.html          # Main HTML structure with canvas element
├── game.js            # Core game logic (game loop, entities, collisions)
├── style.css          # Vintage-inspired styling
├── Dockerfile         # Nginx alpine image configuration
├── nginx.conf         # Nginx server configuration
├── .dockerignore      # Docker ignore patterns
└── README.md          # This file
```

### Code Organization

The game logic is organized into clear sections:

1. **Configuration** - Game constants and settings
2. **Game State** - State management (MENU, PLAYING, GAME_OVER)
3. **Entity Classes** - Player, Enemy, and Bullet classes
4. **Collision Detection** - AABB (Axis-Aligned Bounding Box) collision system
5. **Enemy Management** - Wave generation and movement patterns
6. **Input Handling** - Keyboard event management
7. **Game Loop** - Main animation loop using `requestAnimationFrame`
8. **State Management** - Game initialization, start, game over, restart

## Game Mechanics

### Controls

- **Arrow Keys** (← →) or **A/D** - Move player ship left/right
- **Spacebar** - Shoot bullets
- **Spacebar** (on menu/game over) - Start/Restart game

### Gameplay

1. **Player Ship:**
   - Moves horizontally across the bottom of the screen
   - Can shoot bullets upward
   - Has 3 lives

2. **Enemy Invaders:**
   - 5 rows of 10 enemies (50 total)
   - Move side-to-side as a group
   - Step down when reaching screen edges
   - Randomly shoot bullets downward
   - Award 10 points when destroyed

3. **Collisions:**
   - Player bullets destroy enemies
   - Enemy bullets destroy player (loses a life)
   - Game ends when:
     - Player runs out of lives
     - Enemies reach the player's position
     - All enemies are destroyed

4. **Scoring:**
   - 10 points per enemy destroyed
   - Score displayed in top-left corner
   - Lives displayed in top-right corner

## Code Walkthrough

### index.html

The HTML structure is minimal:
- Canvas element for game rendering
- Overlay divs for score and lives display
- Menu and game over screens
- Script tag loading game.js

### game.js

The game logic is contained in a single file (~300 lines) with clear sections:

#### Configuration Section
```javascript
const CONFIG = {
    CANVAS_WIDTH: 800,
    CANVAS_HEIGHT: 600,
    // ... game constants
};
```

#### Entity Classes

**Player Class:**
- Handles position, movement, and rendering
- Methods: `moveLeft()`, `moveRight()`, `draw()`, `getBounds()`

**Enemy Class:**
- Represents individual enemy invaders
- Methods: `move()`, `moveDown()`, `draw()`, `getBounds()`

**Bullet Class:**
- Handles bullet movement and rendering
- Supports both player (upward) and enemy (downward) bullets
- Methods: `update()`, `draw()`, `getBounds()`

#### Collision Detection

Uses AABB (Axis-Aligned Bounding Box) collision detection:
```javascript
function checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}
```

#### Game Loop

The main game loop uses `requestAnimationFrame` for smooth 60 FPS animation:
1. Clear canvas
2. Handle input
3. Update game entities
4. Check collisions
5. Draw everything
6. Request next frame

### style.css

Vintage-inspired styling with:
- Dark background (#000000)
- Neon green accents (#00ff00)
- Cyan highlights (#00ffff)
- Monospace font for retro feel
- Glowing text effects using text-shadow
- Pixelated rendering hints

## Docker Deployment

### Dockerfile

The Dockerfile uses `nginx:alpine` as the base image for minimal size:
- Copies static files to `/usr/share/nginx/html`
- Copies custom nginx configuration
- Exposes port 80

### nginx.conf

Custom Nginx configuration includes:
- Gzip compression for performance
- Proper MIME types
- Static asset caching
- Security headers

### Building and Running

```bash
# Build image
docker build -t space-invaders .

# Run container
docker run -d -p 8080:80 --name space-invaders space-invaders

# Stop container
docker stop space-invaders

# Remove container
docker rm space-invaders
```

## Development

### Local Development (without Docker)

You can also run the game locally without Docker:

1. Simply open `index.html` in a web browser, or
2. Use a simple HTTP server:
   ```bash
   # Python 3
   python -m http.server 8000
   
   # Node.js (if you have http-server installed)
   npx http-server -p 8000
   ```

Then navigate to `http://localhost:8000`

### Code Style

- Clear, descriptive variable and function names
- Comprehensive inline comments
- Consistent indentation (spaces)
- Modular functions for reusability
- Class-based structure for entities

## Best Practices Applied

1. **Separation of Concerns** - HTML (structure), CSS (presentation), JS (logic)
2. **No Dependencies** - Pure vanilla JavaScript
3. **Clear Comments** - Every major section and function documented
4. **Descriptive Names** - Self-documenting code
5. **Docker Best Practices** - Alpine image, .dockerignore, proper configuration
6. **Security** - Security headers in nginx configuration
7. **Performance** - Gzip compression, asset caching
8. **Accessibility** - Semantic HTML structure

## Extending the Game

Potential enhancements (not included in minimal version):
- Sound effects
- Power-ups
- Multiple enemy types
- Progressive difficulty
- High score persistence
- Particle effects
- Sprite graphics instead of rectangles

## Troubleshooting

### Game not loading
- Check that all files are in the correct directory
- Verify Docker container is running: `docker ps`
- Check browser console for errors

### Port already in use
- Use a different port: `docker run -p 8081:80 space-invaders`

### Canvas not rendering
- Ensure JavaScript is enabled in browser
- Check browser console for errors

## License

This is a minimal implementation for educational purposes. Feel free to use and modify as needed.

## Acknowledgments

Inspired by the classic Space Invaders arcade game (1978). This implementation focuses on simplicity and clarity over advanced features.
