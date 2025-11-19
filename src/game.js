// 将类挂载到全局window对象
window.Game = class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        
        this.state = 'START'; // START, PLAYING, PAUSED, GAME_OVER
        this.score = 0;
        this.level = 1;
        this.lives = 3;
        
        this.player = null;
        this.enemies = [];
        this.bullets = [];
        this.powerups = [];
        this.particles = [];
        this.boss = null;
        
        this.keys = {};
        this.lastTime = 0;
        this.deltaTime = 0;
        
        this.backgroundOffset = 0;
        this.backgroundSpeed = 1;
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.createStarfield();
    }
    
    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            
            if (e.code === 'Space') {
                e.preventDefault();
                if (this.state === 'START') {
                    this.startGame();
                } else if (this.state === 'GAME_OVER') {
                    this.restartGame();
                }
            }
            
            if (e.code === 'KeyP' && this.state === 'PLAYING') {
                this.state = 'PAUSED';
            } else if (e.code === 'KeyP' && this.state === 'PAUSED') {
                this.state = 'PLAYING';
            }
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
        
        document.getElementById('startButton').addEventListener('click', () => {
            this.startGame();
        });
    }
    
    startGame() {
        document.getElementById('startScreen').style.display = 'none';
        this.state = 'PLAYING';
        this.score = 0;
        this.level = 1;
        this.lives = 3;
        
        this.player = new Player(this.width / 2, this.height - 100);
        this.enemies = [];
        this.bullets = [];
        this.powerups = [];
        this.particles = [];
        this.boss = null;
        
        LevelManager.loadLevel(this.level);
        this.updateUI();
    }
    
    restartGame() {
        document.getElementById('gameOver').style.display = 'none';
        this.startGame();
    }
    
    gameOver() {
        this.state = 'GAME_OVER';
        document.getElementById('gameOver').style.display = 'block';
        document.getElementById('finalScore').textContent = this.score;
    }
    
    update(deltaTime) {
        if (this.state !== 'PLAYING') return;
        
        this.deltaTime = deltaTime;
        
        // 更新背景
        this.updateBackground();
        
        // 更新玩家
        if (this.player) {
            this.player.update(deltaTime, this.keys);
            this.player.shoot(this.bullets);
        }
        
        // 更新敌机
        this.enemies.forEach(enemy => enemy.update(deltaTime));
        this.enemies = this.enemies.filter(enemy => !enemy.destroyed);
        
        // 更新Boss
        if (this.boss) {
            this.boss.update(deltaTime, this.player, this);
            if (this.boss.destroyed) {
                this.boss = null;
                this.completeLevel();
            }
        }
        
        // 更新子弹
        this.bullets.forEach(bullet => bullet.update(deltaTime));
        this.bullets = this.bullets.filter(bullet => !bullet.destroyed);
        
        // 更新道具
        this.powerups.forEach(powerup => powerup.update(deltaTime));
        this.powerups = this.powerups.filter(powerup => !powerup.destroyed);
        
        // 更新粒子效果
        this.particles.forEach(particle => particle.update(deltaTime));
        this.particles = this.particles.filter(particle => !particle.destroyed);
        
        // 碰撞检测
        this.checkCollisions();
        
        // 生成敌机
        if (LevelManager && typeof LevelManager.spawnEnemies === 'function') {
            LevelManager.spawnEnemies(this);
        }
        
        // 检查关卡完成
        if (LevelManager && typeof LevelManager.isLevelComplete === 'function' && LevelManager.isLevelComplete(this)) {
            this.completeLevel();
        }
        
        this.updateUI();
    }
    
    updateBackground() {
        this.backgroundOffset += this.backgroundSpeed;
        if (this.backgroundOffset >= this.height) {
            this.backgroundOffset = 0;
        }
    }
    
    checkCollisions() {
        // 玩家子弹击中敌机
        this.bullets.forEach(bullet => {
            if (bullet.owner === 'player') {
                this.enemies.forEach(enemy => {
                    if (this.checkCollision(bullet, enemy)) {
                        bullet.destroyed = true;
                        enemy.takeDamage(bullet.damage);
                        
                        if (enemy.destroyed) {
                            this.score += enemy.score;
                            this.createExplosion(enemy.x, enemy.y);
                            
                            // 掉落道具
                            if (Math.random() < 0.2) {
                                this.spawnPowerup(enemy.x, enemy.y);
                            }
                        }
                    }
                });
                
                // 击中Boss
                if (this.boss && this.checkCollision(bullet, this.boss)) {
                    bullet.destroyed = true;
                    this.boss.takeDamage(bullet.damage);
                    this.createExplosion(bullet.x, bullet.y);
                }
            }
        });
        
        // 敌机子弹击中玩家
        this.bullets.forEach(bullet => {
            if (bullet.owner === 'enemy' && this.player && this.checkCollision(bullet, this.player)) {
                bullet.destroyed = true;
                this.player.takeDamage(bullet.damage);
                this.createExplosion(bullet.x, bullet.y);
                
                if (this.player.health <= 0) {
                    this.lives--;
                    if (this.lives <= 0) {
                        this.gameOver();
                    } else {
                        this.player.respawn();
                    }
                }
            }
        });
        
        // 玩家收集道具
        this.powerups.forEach(powerup => {
            if (this.player && this.checkCollision(powerup, this.player)) {
                powerup.apply(this.player);
                powerup.destroyed = true;
            }
        });
        
        // 敌机撞击玩家
        this.enemies.forEach(enemy => {
            if (this.player && this.checkCollision(enemy, this.player)) {
                enemy.destroyed = true;
                this.player.takeDamage(20);
                this.createExplosion(enemy.x, enemy.y);
                
                if (this.player.health <= 0) {
                    this.lives--;
                    if (this.lives <= 0) {
                        this.gameOver();
                    } else {
                        this.player.respawn();
                    }
                }
            }
        });
    }
    
    checkCollision(obj1, obj2) {
        return obj1.x < obj2.x + obj2.width &&
               obj1.x + obj1.width > obj2.x &&
               obj1.y < obj2.y + obj2.height &&
               obj1.y + obj1.height > obj2.y;
    }
    
    spawnPowerup(x, y) {
        const types = ['weapon', 'shield', 'health', 'score'];
        const type = types[Math.floor(Math.random() * types.length)];
        this.powerups.push(new Powerup(x, y, type));
    }
    
    createExplosion(x, y) {
        for (let i = 0; i < 10; i++) {
            this.particles.push(new Particle(
                x + Math.random() * 20 - 10,
                y + Math.random() * 20 - 10,
                Math.random() * 6 - 3,
                Math.random() * 6 - 3,
                '#ff6600',
                30
            ));
        }
    }
    
    completeLevel() {
        this.level++;
        this.score += 1000; // 关卡完成奖励
        
        if (this.level > 5) { // 假设只有5个关卡
            this.gameOver(); // 或者显示胜利画面
        } else {
            LevelManager.loadLevel(this.level);
        }
    }
    
    updateUI() {
        document.getElementById('score').textContent = `分数: ${this.score}`;
        document.getElementById('health').textContent = `生命值: ${this.player ? this.player.health : 0}`;
        document.getElementById('level').textContent = `关卡: ${this.level}`;
        document.getElementById('weaponLevel').textContent = `武器等级: ${this.player ? this.player.weaponLevel : 1}`;
        document.getElementById('shieldLevel').textContent = `护盾等级: ${this.player ? this.player.shieldLevel : 0}`;
    }
    
    render() {
        // 清空画布
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        // 绘制背景
        this.drawBackground();
        
        // 绘制粒子效果
        this.particles.forEach(particle => particle.render(this.ctx));
        
        // 绘制道具
        this.powerups.forEach(powerup => powerup.render(this.ctx));
        
        // 绘制玩家
        if (this.player) {
            this.player.render(this.ctx);
        }
        
        // 绘制敌机
        this.enemies.forEach(enemy => enemy.render(this.ctx));
        
        // 绘制Boss
        if (this.boss) {
            this.boss.render(this.ctx);
        }
        
        // 绘制子弹
        this.bullets.forEach(bullet => bullet.render(this.ctx));
    }
    
    drawBackground() {
        // 绘制星空背景
        this.ctx.fillStyle = '#001122';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        // 绘制星星
        this.ctx.fillStyle = '#ffffff';
        for (let i = 0; i < 100; i++) {
            const x = (i * 37) % this.width;
            const y = (i * 73 + this.backgroundOffset) % this.height;
            const size = (i % 3) + 1;
            this.ctx.fillRect(x, y, size, size);
        }
        
        // 绘制地面轮廓（简单的山脊线）
        this.ctx.strokeStyle = '#003366';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.moveTo(0, this.height - 50);
        for (let x = 0; x <= this.width; x += 50) {
            const y = this.height - 50 - Math.sin(x * 0.02) * 20;
            this.ctx.lineTo(x, y);
        }
        this.ctx.stroke();
    }
    
    createStarfield() {
        // 预生成星星位置用于背景
        this.stars = [];
        for (let i = 0; i < 200; i++) {
            this.stars.push({
                x: Math.random() * this.width,
                y: Math.random() * this.height,
                speed: Math.random() * 2 + 1,
                size: Math.random() * 2 + 1
            });
        }
    }
}

// 粒子类
window.Particle = class Particle {
    constructor(x, y, vx, vy, color, life) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.color = color;
        this.life = life;
        this.maxLife = life;
        this.destroyed = false;
    }
    
    update(deltaTime) {
        this.x += this.vx;
        this.y += this.vy;
        this.life--;
        
        if (this.life <= 0) {
            this.destroyed = true;
        }
    }
    
    render(ctx) {
        const alpha = this.life / this.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, 3, 3);
        ctx.restore();
    }
}