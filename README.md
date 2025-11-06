# Space Invaders - Minimal Implementation

```
   _____                        _____                     _               
  / ____|                      |_   _|                   | |              
 | (___  _ __   __ _  ___ ___    | |  _ ____   ____ _  __| | ___ _ __ ___ 
  \___ \| '_ \ / _` |/ __/ _ \   | | | '_ \ \ / / _` |/ _` |/ _ \ '__/ __|
  ____) | |_) | (_| | (_|  __/  _| |_| | | \ V / (_| | (_| |  __/ |  \__ \
 |_____/| .__/ \__,_|\___\___| |_____|_| |_|\_/ \__,_|\__,_|\___|_|  |___/
        | |                                                               
        |_|                                                               
```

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

#### Option 1: Using Docker Compose (Recommended for Development)

**Basic usage:**
```bash
# Start the game (foreground mode - see logs)
docker-compose up

# Start the game in detached/background mode
docker-compose up -d

# Stop the game
docker-compose down

# Stop and remove volumes
docker-compose down -v
```

**Development workflow:**
1. **Start the game:**
   ```bash
   docker-compose up
   ```
   Or run in background: `docker-compose up -d`

2. **Open your browser:**
   Navigate to `http://localhost:8080`

3. **Make changes:**
   - Edit any file (`game.js`, `index.html`, `style.css`)
   - Refresh your browser - changes appear immediately!
   - No rebuild needed thanks to volume mounting

4. **View logs:**
   ```bash
   docker-compose logs -f
   ```

5. **Restart the container:**
   ```bash
   docker-compose restart
   ```

6. **Rebuild and restart (if Dockerfile changes):**
   ```bash
   docker-compose up --build
   ```

7. **Stop the container:**
   - If running in foreground: Press `Ctrl+C`
   - If running in background: `docker-compose down`

#### Option 2: Using Docker Commands

1. **Build the Docker image (only needed once):**
   ```bash
   docker build -t space-invaders .
   ```

2. **Run with volume mounting (changes appear immediately):**
   ```bash
   docker run -p 8080:80 -v $(pwd):/usr/share/nginx/html:ro space-invaders
   ```

3. **Open your browser:**
   Navigate to `http://localhost:8080`

**Note:** The Dockerfile now uses volume mounting for development, so file changes appear immediately without rebuilding the image.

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
- Copies only nginx configuration (files are mounted as volume for development)
- Exposes port 80
- Designed for development with live file updates

### docker-compose.yml

The `docker-compose.yml` file simplifies container management:
- **Service definition**: Defines the `space-invaders` service
- **Port mapping**: Maps container port 80 to host port 8080
- **Volume mounting**: Mounts current directory to `/usr/share/nginx/html` for live updates
- **Auto-restart**: Container restarts automatically unless stopped manually
- **Build context**: Uses the local Dockerfile for building

Key configuration:
```yaml
volumes:
  - .:/usr/share/nginx/html:ro  # Mount current dir (read-only for safety)
ports:
  - "8080:80"                     # Host:Container port mapping
restart: unless-stopped           # Auto-restart policy
```

### nginx.conf

Custom Nginx configuration includes:
- Gzip compression for performance
- Proper MIME types
- Cache disabled for development (changes appear immediately)
- Security headers

### Building and Running

**Development (with live updates):**

*Using Docker Compose (recommended):*
```bash
# Start in foreground (see logs)
docker-compose up

# Start in background
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down

# Rebuild if Dockerfile changes
docker-compose up --build
```

*Using Docker commands directly:*
```bash
docker build -t space-invaders .
docker run -p 8080:80 -v $(pwd):/usr/share/nginx/html:ro space-invaders
```

**Production (files copied into image):**
For production, you may want to copy files into the image. Modify the Dockerfile to include:
```dockerfile
COPY index.html game.js style.css /usr/share/nginx/html/
```

## GitHub Pages Deployment

This project can be easily deployed to GitHub Pages for free hosting.

### Automatic Deployment via GitHub Actions

The repository includes a GitHub Actions workflow (`.github/workflows/deploy.yml`) that automatically deploys to GitHub Pages when you push to the `main` branch.

**Setup Steps:**

1. **Push your code to GitHub:**
   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Enable GitHub Pages:**
   - Go to your repository on GitHub
   - Navigate to **Settings** → **Pages**
   - Under **Source**, select **GitHub Actions**
   - Save

3. **Deploy:**
   - The workflow will automatically run on every push to `main`
   - Or manually trigger it from the **Actions** tab → **Deploy to GitHub Pages** → **Run workflow**

4. **Access your game:**
   - Your game will be available at: `https://[your-username].github.io/[repository-name]/`
   - GitHub Pages typically takes 1-2 minutes to build and deploy

**Manual Deployment:**
If you prefer to deploy manually, you can also:
- Go to **Settings** → **Pages**
- Select your branch (e.g., `main`) and `/ (root)` as the source
- Save

### Notes

- The workflow is configured for the `main` branch. If your default branch is `master`, update the workflow file accordingly.
- Only static files (`index.html`, `game.js`, `style.css`) are needed for GitHub Pages.
- Docker files are not needed for GitHub Pages deployment (they're for local development).
- GitHub Pages serves over HTTPS, which works perfectly with the Canvas API.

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
- **Verify Docker container is running**:
  - Docker Compose: `docker-compose ps`
  - Docker: `docker ps`
- Check browser console for errors
- Verify the service is responding: `curl http://localhost:8080`

### Port already in use
- **Docker Compose**: Edit `docker-compose.yml` and change `"8080:80"` to `"8081:80"`, then run `docker-compose up`
- **Docker command**: Use a different port: `docker run -p 8081:80 space-invaders`

### Docker Compose issues
- **Container already running**: Run `docker-compose down` first, then `docker-compose up`
- **Changes not appearing**: Make sure you're using `docker-compose up` (volume mounting) not the old build method
- **View container status**: `docker-compose ps`
- **Check logs**: `docker-compose logs` or `docker-compose logs -f` for follow mode
- **Force rebuild**: `docker-compose up --build` to rebuild the image
- **Clean start**: `docker-compose down -v && docker-compose up` to remove volumes and restart

### Canvas not rendering
- Ensure JavaScript is enabled in browser
- Check browser console for errors

## License

This is a minimal implementation for educational purposes. Feel free to use and modify as needed.

## Acknowledgments

Inspired by the classic Space Invaders arcade game (1978). This implementation focuses on simplicity and clarity over advanced features.
