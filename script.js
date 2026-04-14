const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');

// 1. GAME SETTINGS
canvas.width = 800;
canvas.height = 400;

let score = 0;
let gameActive = true;
let gameSpeed = 5;
let obstacles = [];
let spawnTimer = 0;

// 2. PLAYER OBJECT
const player = {
    x: 50,
    y: 350,
    width: 40,
    height: 40,
    color: '#028ea7',
    dy: 0,
    jumpForce: 12,
    gravity: 0.6,
    grounded: false,

    jump() {
        if (this.grounded) {
            this.dy = -this.jumpForce;
            this.grounded = false;
        }
    },

    update() {
        this.dy += this.gravity;
        this.y += this.dy;

        if (this.y + this.height > canvas.height) {
            this.y = canvas.height - this.height;
            this.dy = 0;
            this.grounded = true;
        }
        this.draw();
    },

    draw() {
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.shadowBlur = 0;
    }
};

// 3. OBSTACLE MANAGEMENT
function spawnObstacle() {
    const height = Math.random() * (70 - 30) + 30;
    obstacles.push({
        x: canvas.width,
        y: canvas.height - height,
        width: 30,
        height: height,
        color: '#ff007b'
    });
}

function handleObstacles() {
    spawnTimer++;
    // Spawning logic: gets faster as score increases
    if (spawnTimer > Math.max(40, 100 - score / 10)) {
        spawnObstacle();
        spawnTimer = 0;
    }

    for (let i = obstacles.length - 1; i >= 0; i--) {
        let o = obstacles[i];
        o.x -= gameSpeed;

        ctx.fillStyle = o.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = o.color;
        ctx.fillRect(o.x, o.y, o.width, o.height);
        ctx.shadowBlur = 0;

        // Collision Detection
        if (
            player.x < o.x + o.width &&
            player.x + player.width > o.x &&
            player.y < o.y + o.height &&
            player.y + player.height > o.y
        ) {
            gameOver();
        }

        // Remove off-screen and update score
        if (o.x + o.width < 0) {
            obstacles.splice(i, 1);
            score++;
            scoreElement.innerText = `Score: ${score}`;
            gameSpeed += 0.1;
        }
    }
}

// 4. CORE ENGINE
function gameOver() {
    gameActive = false;
    ctx.fillStyle = 'white';
    ctx.font = 'bold 40px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2);
    ctx.font = '20px Arial';
    ctx.fillText('Press Space to Restart', canvas.width / 2, canvas.height / 2 + 40);
}

function restartGame() {
    score = 0;
    gameSpeed = 5;
    obstacles = [];
    gameActive = true;
    scoreElement.innerText = `Score: 0`;
    animate();
}

function animate() {
    if (!gameActive) return;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    player.update();
    handleObstacles();

    requestAnimationFrame(animate);
}

// 5. EVENT LISTENERS
window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        if (gameActive) {
            player.jump();
        } else {
            restartGame();
        }
    }
});

canvas.addEventListener('touchstart', () => {
    if (gameActive) {
        player.jump();
    } else {
        restartGame();
    }
});

// Start the loop
animate();