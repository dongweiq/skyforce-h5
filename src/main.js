// 游戏主入口文件
let game;
let powerupManager;
let lastTime = 0;
let fps = 0;
let frameCount = 0;
let fpsTimer = 0;

// 初始化游戏
function init() {
    console.log('初始化傲气雄鹰游戏...');
    
    // 创建游戏实例
    game = new Game();
    powerupManager = new PowerupManager();
    
    // 设置游戏循环
    requestAnimationFrame(gameLoop);
    
    console.log('游戏初始化完成');
}

// 游戏主循环
function gameLoop(currentTime) {
    // 计算时间差
    const deltaTime = currentTime - lastTime;
    lastTime = currentTime;
    
    // 更新FPS
    updateFPS(deltaTime);
    
    // 更新游戏逻辑
    if (game.state === 'PLAYING') {
        updateGame(deltaTime);
    }
    
    // 渲染游戏
    renderGame();
    
    // 继续循环
    requestAnimationFrame(gameLoop);
}

// 更新游戏逻辑
function updateGame(deltaTime) {
    // 更新游戏核心逻辑
    game.update(deltaTime);
    
    // 更新道具管理器
    powerupManager.update(deltaTime, game);
    
    // 处理Boss生成
    if (LevelManager && typeof LevelManager.shouldSpawnBoss === 'function' && LevelManager.shouldSpawnBoss(game)) {
        LevelManager.spawnBoss(game);
    }
    
    // 处理道具收集
    handlePowerupCollection();
    
    // 处理特殊效果
    handleSpecialEffects();
    
    // 更新背景速度
    game.backgroundSpeed = LevelManager && typeof LevelManager.getBackgroundSpeed === 'function' ? LevelManager.getBackgroundSpeed() : 1;
    
    // 性能监控
    updatePerformance();
}

// 渲染游戏
function renderGame() {
    // 清空画布
    game.ctx.clearRect(0, 0, game.width, game.height);
    
    // 渲染游戏对象
    game.render();
    
    // 渲染道具
    powerupManager.render(game.ctx);
    
    // 渲染特殊效果
    renderSpecialEffects();
    
    // 渲染调试信息
    if (game.state === 'PLAYING' && game.keys && game.keys['KeyF1']) {
        renderDebugInfo();
    }
}

// 处理道具收集
function handlePowerupCollection() {
    if (!game || !game.powerups || !game.player) return;
    
    game.powerups.forEach(powerup => {
        if (game.player && game.checkCollision(powerup, game.player)) {
            // 应用道具效果
            powerup.apply(game.player);
            
            // 处理分数道具
            if (powerup.type === 'score') {
                game.score += powerup.value;
            }
            
            // 显示效果文字
            if (powerupManager) {
                powerupManager.addEffectText(
                    powerup.x + powerup.width / 2,
                    powerup.y,
                    powerup.effectText || '道具效果',
                    powerup.color
                );
            }
            
            // 销毁道具
            powerup.destroyed = true;
        }
    });
}

// 处理特殊效果
function handleSpecialEffects() {
    if (!game) return;
    
    // 处理爆炸效果
    if (game.enemies) {
        game.enemies.forEach(enemy => {
            if (enemy.destroyed && !enemy.explosionCreated) {
                // 使用游戏内置方法
                if (game.createExplosion) {
                    game.createExplosion(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);
                }
                enemy.explosionCreated = true;
            }
        });
    }
    
    // 处理Boss爆炸效果
    if (game.boss && game.boss.destroyed && !game.boss.explosionCreated) {
        if (game.createExplosion) {
            game.createExplosion(game.boss.x + game.boss.width / 2, game.boss.y + game.boss.height / 2);
        }
        game.boss.explosionCreated = true;
        game.score += game.boss.score;
    }
}

// 渲染特殊效果
function renderSpecialEffects() {
    // 渲染粒子效果
    if (game && game.particles) {
        game.particles.forEach(particle => {
            if (particle.render) {
                particle.render(game.ctx);
            }
        });
    }
}

// 更新FPS
function updateFPS(deltaTime) {
    frameCount++;
    fpsTimer += deltaTime;
    
    if (fpsTimer >= 1000) {
        fps = Math.round(frameCount * 1000 / fpsTimer);
        frameCount = 0;
        fpsTimer = 0;
    }
}

// 渲染调试信息
function renderDebugInfo() {
    if (!game || !game.ctx) return;
    
    game.ctx.save();
    game.ctx.fillStyle = '#ffffff';
    game.ctx.font = '12px monospace';
    game.ctx.textAlign = 'left';
    
    const debugInfo = [
        `FPS: ${fps}`,
        `状态: ${game.state}`,
        `敌机数量: ${game.enemies ? game.enemies.length : 0}`,
        `子弹数量: ${game.bullets ? game.bullets.length : 0}`,
        `粒子数量: ${game.particles ? game.particles.length : 0}`,
        `道具数量: ${game.powerups ? game.powerups.length : 0}`,
        `Boss存在: ${game.boss ? '是' : '否'}`,
        `关卡: ${LevelManager ? LevelManager.currentLevel : '未知'}`,
        `波次: ${LevelManager ? LevelManager.waveNumber : '未知'}`,
        `进度: ${LevelManager && typeof LevelManager.getProgress === 'function' ? LevelManager.getProgress().toFixed(1) : '0'}%`
    ];
    
    debugInfo.forEach((info, index) => {
        game.ctx.fillText(info, 10, 100 + index * 15);
    });
    
    game.ctx.restore();
}

// 键盘事件处理
document.addEventListener('keydown', (e) => {
    // 防止默认行为
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        e.preventDefault();
    }
    
    // 调试快捷键
    if (e.code === 'KeyF2' && game && game.state === 'PLAYING') {
        // 立即生成Boss（调试用）
        if (!game.boss && LevelManager && typeof LevelManager.spawnBoss === 'function') {
            LevelManager.spawnBoss(game);
        }
    }
    
    if (e.code === 'KeyF3' && game && game.state === 'PLAYING') {
        // 立即升级武器（调试用）
        if (game.player && game.player.upgradeWeapon) {
            game.player.upgradeWeapon();
        }
    }
    
    if (e.code === 'KeyF4' && game && game.state === 'PLAYING') {
        // 立即获得护盾（调试用）
        if (game.player && game.player.upgradeShield) {
            game.player.upgradeShield();
        }
    }
    
    if (e.code === 'KeyF5' && game && game.state === 'PLAYING') {
        // 增加分数（调试用）
        game.score += 1000;
    }
});

// 窗口大小调整
window.addEventListener('resize', () => {
    // 保持游戏画布大小固定
    // 可以在这里添加响应式布局逻辑
});

// 页面可见性变化
document.addEventListener('visibilitychange', () => {
    if (document.hidden && game && game.state === 'PLAYING') {
        // 页面隐藏时暂停游戏
        game.state = 'PAUSED';
    }
});

// 错误处理
window.addEventListener('error', (e) => {
    console.error('游戏发生错误:', e.error);
    if (game) {
        game.state = 'ERROR';
    }
});

// 性能监控
let performanceMonitor = {
    frameTimes: [],
    lastFrameTime: performance.now(),
    
    recordFrameTime() {
        const now = performance.now();
        const frameTime = now - this.lastFrameTime;
        this.frameTimes.push(frameTime);
        
        if (this.frameTimes.length > 60) {
            this.frameTimes.shift();
        }
        
        this.lastFrameTime = now;
    },
    
    getAverageFrameTime() {
        if (this.frameTimes.length === 0) return 0;
        return this.frameTimes.reduce((sum, time) => sum + time, 0) / this.frameTimes.length;
    },
    
    getPerformanceStatus() {
        const avgFrameTime = this.getAverageFrameTime();
        if (avgFrameTime < 16.67) return 'excellent';
        if (avgFrameTime < 20) return 'good';
        if (avgFrameTime < 30) return 'fair';
        return 'poor';
    }
};

// 在游戏循环中记录性能
function updatePerformance() {
    performanceMonitor.recordFrameTime();
    
    // 如果性能较差，减少特效
    const status = performanceMonitor.getPerformanceStatus();
    if (status === 'poor' && game && game.particles) {
        // 减少粒子数量
        if (game.particles.length > 50) {
            game.particles = game.particles.slice(0, 50);
        }
    }
}

// 游戏结束处理
function handleGameOver() {
    // 保存高分
    const highScore = localStorage.getItem('skyforce_highscore') || 0;
    if (game && game.score > highScore) {
        localStorage.setItem('skyforce_highscore', game.score);
    }
    
    // 显示统计信息
    console.log('游戏结束统计:');
    console.log(`最终分数: ${game ? game.score : 0}`);
    console.log(`到达关卡: ${game ? game.level : 0}`);
    console.log(`击败敌机: ${game ? (game.enemiesKilled || 0) : 0}`);
    console.log(`收集道具: ${game ? (game.powerupsCollected || 0) : 0}`);
}

// 初始化游戏
window.addEventListener('load', () => {
    init();
});

// 导出游戏实例供调试使用 - 确保游戏完全加载后
setTimeout(() => {
    if (game) {
        window.game = game;
        window.powerupManager = powerupManager;
    }
}, 1000);