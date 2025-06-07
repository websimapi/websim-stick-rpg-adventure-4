// Game canvas setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Set canvas size to fill window
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Player character
const player = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    width: 64,
    height: 64,
    speed: 3,
    frameX: 0,
    frameY: 0,
    frameCount: 4,  // Number of animation frames
    frameTimer: 0,
    frameInterval: 10, // How many game ticks between frame changes
    moving: false,
    direction: 'right'
};

// Controls
const keys = {
    ArrowUp: false,
    ArrowDown: false,
    ArrowLeft: false,
    ArrowRight: false
};

// Load sprite sheet
const playerSprite = new Image();
playerSprite.src = 'player_spritesheet.png';

// Event listeners for keyboard input
window.addEventListener('keydown', function(e) {
    if (keys.hasOwnProperty(e.key)) {
        keys[e.key] = true;
        player.moving = true;
    }
});

window.addEventListener('keyup', function(e) {
    if (keys.hasOwnProperty(e.key)) {
        keys[e.key] = false;
        
        // Check if player has stopped moving
        if (!keys.ArrowUp && !keys.ArrowDown && !keys.ArrowLeft && !keys.ArrowRight) {
            player.moving = false;
            player.frameX = 0; // Reset to standing pose
        }
    }
});

// Touch controls for mobile
let touchStartX, touchStartY;

window.addEventListener('touchstart', function(e) {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
});

window.addEventListener('touchmove', function(e) {
    e.preventDefault();
    player.moving = true;
    
    const touchX = e.touches[0].clientX;
    const touchY = e.touches[0].clientY;
    
    // Reset all keys
    keys.ArrowUp = false;
    keys.ArrowDown = false;
    keys.ArrowLeft = false;
    keys.ArrowRight = false;
    
    // Determine direction based on touch movement
    const diffX = touchX - touchStartX;
    const diffY = touchY - touchStartY;
    
    if (Math.abs(diffX) > Math.abs(diffY)) {
        // Horizontal movement
        if (diffX > 0) {
            keys.ArrowRight = true;
            player.direction = 'right';
        } else {
            keys.ArrowLeft = true;
            player.direction = 'left';
        }
    } else {
        // Vertical movement
        if (diffY > 0) {
            keys.ArrowDown = true;
        } else {
            keys.ArrowUp = true;
        }
    }
});

window.addEventListener('touchend', function(e) {
    player.moving = false;
    keys.ArrowUp = false;
    keys.ArrowDown = false;
    keys.ArrowLeft = false;
    keys.ArrowRight = false;
    player.frameX = 0; // Reset to standing pose
});

// Update player position and animation
function updatePlayer() {
    // Movement
    if (keys.ArrowUp && player.y > 0) {
        player.y -= player.speed;
        player.moving = true;
    }
    if (keys.ArrowDown && player.y < canvas.height - player.height) {
        player.y += player.speed;
        player.moving = true;
    }
    if (keys.ArrowLeft && player.x > 0) {
        player.x -= player.speed;
        player.moving = true;
        player.direction = 'left';
    }
    if (keys.ArrowRight && player.x < canvas.width - player.width) {
        player.x += player.speed;
        player.moving = true;
        player.direction = 'right';
    }
    
    // Animation
    if (player.moving) {
        player.frameTimer++;
        if (player.frameTimer > player.frameInterval) {
            player.frameTimer = 0;
            player.frameX = (player.frameX + 1) % player.frameCount;
        }
    } else {
        player.frameX = 0; // Standing pose
    }
}

// Draw the game
function draw() {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw player sprite
    const frameWidth = playerSprite.width / player.frameCount;
    
    // Flip the sprite based on direction
    ctx.save();
    if (player.direction === 'left') {
        ctx.translate(player.x + player.width, player.y);
        ctx.scale(-1, 1);
    } else {
        ctx.translate(player.x, player.y);
    }
    
    ctx.drawImage(
        playerSprite,
        player.frameX * frameWidth, 0,
        frameWidth, playerSprite.height,
        0, 0,
        player.width, player.height
    );
    
    ctx.restore();
}

// Game loop
function gameLoop() {
    updatePlayer();
    draw();
    requestAnimationFrame(gameLoop);
}

// Start the game when the sprite sheet is loaded
playerSprite.onload = function() {
    gameLoop();
};