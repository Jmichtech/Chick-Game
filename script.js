
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Player
const player = {
    x: canvas.width / 2 - 25,
    y: canvas.height - 60,
    width: 50,
    height: 50,
    speed: 10,
    dx: 0
};

// Obstacles
const obstacles = [];
const obstacleWidth = 50;
const obstacleHeight = 50;
const obstacleSpeed = 3;
let obstacleSpawnRate = 2000; // milliseconds

// Game state
let score = 0;
let gameOver = false;

// --- Drawing Functions ---

function drawPlayer() {
    ctx.fillStyle = 'yellow';
    ctx.fillRect(player.x, player.y, player.width, player.height);
}

function drawObstacles() {
    ctx.fillStyle = 'red';
    obstacles.forEach(obstacle => {
        ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
    });
}

function drawScore() {
    ctx.fillStyle = 'black';
    ctx.font = '20px Arial';
    ctx.fillText(`Score: ${score}`, 10, 25);
}

// --- Game Logic ---

function clearCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function movePlayer() {
    player.x += player.dx;

    // Wall detection
    if (player.x < 0) {
        player.x = 0;
    }
    if (player.x + player.width > canvas.width) {
        player.x = canvas.width - player.width;
    }
}

function createObstacle() {
    const x = Math.random() * (canvas.width - obstacleWidth);
    obstacles.push({
        x: x,
        y: 0,
        width: obstacleWidth,
        height: obstacleHeight
    });
}

function moveObstacles() {
    obstacles.forEach(obstacle => {
        obstacle.y += obstacleSpeed;
    });
}

function checkCollision() {
    obstacles.forEach(obstacle => {
        // Simple AABB collision detection
        if (
            player.x < obstacle.x + obstacle.width &&
            player.x + player.width > obstacle.x &&
            player.y < obstacle.y + obstacle.height &&
            player.y + player.height > obstacle.y
        ) {
            gameOver = true;
        }
    });
}

function removeOffscreenObstacles() {
    // Filter out obstacles that are off the bottom of the screen
    for (let i = obstacles.length - 1; i >= 0; i--) {
        if (obstacles[i].y > canvas.height) {
            obstacles.splice(i, 1);
        }
    }
}


// --- Game Loop ---

let lastObstacleTime = 0;

function update(time = 0) {
    if (gameOver) {
        ctx.fillStyle = 'black';
        ctx.font = '40px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Game Over', canvas.width / 2, canvas.height / 2 - 40);
        ctx.font = '20px Arial';
        ctx.fillText(`Final Score: ${score}`, canvas.width / 2, canvas.height / 2);
        ctx.fillText('Press Enter to Restart', canvas.width / 2, canvas.height / 2 + 40);
        return;
    }

    clearCanvas();

    // Player
    movePlayer();
    drawPlayer();

    // Obstacles
    if (time - lastObstacleTime > obstacleSpawnRate) {
        createObstacle();
        lastObstacleTime = time;
        // Optional: Increase difficulty
        if (obstacleSpawnRate > 500) {
            obstacleSpawnRate -= 50;
        }
    }
    moveObstacles();
    drawObstacles();
    
    // Collision and Score
    checkCollision();
    removeOffscreenObstacles();
    score++;
    drawScore();


    requestAnimationFrame(update);
}

// --- Controls ---

function keyDown(e) {
    if (e.key === 'ArrowRight' || e.key === 'Right') {
        player.dx = player.speed;
    } else if (e.key === 'ArrowLeft' || e.key === 'Left') {
        player.dx = -player.speed;
    }
}

function keyUp(e) {
    if (
        e.key === 'ArrowRight' ||
        e.key === 'Right' ||
        e.key === 'ArrowLeft' ||
        e.key === 'Left'
    ) {
        player.dx = 0;
    }
}

function restartGame(e) {
    if (gameOver && e.key === 'Enter') {
        // Reset game state
        obstacles.length = 0;
        player.x = canvas.width / 2 - 25;
        player.y = canvas.height - 60;
        score = 0;
        obstacleSpawnRate = 2000;
        gameOver = false;
        update();
    }
}

document.addEventListener('keydown', keyDown);
document.addEventListener('keyup', keyUp);
document.addEventListener('keydown', restartGame);

// Start the game
update();
