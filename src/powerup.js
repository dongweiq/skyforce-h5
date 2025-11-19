window.Powerup = class Powerup {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.width = 20;
        this.height = 20;
        this.speed = 2;
        this.destroyed = false;
        
        // 动画效果
        this.rotation = 0;
        this.rotationSpeed = 0.05;
        this.bobOffset = Math.random() * Math.PI * 2;
        this.bobSpeed = 0.1;
        this.bobAmount = 3;
        
        // 视觉效果
        this.glowIntensity = 0;
        this.glowDirection = 1;
        this.pulseTimer = 0;
        
        this.setupType(type);
    }
    
    setupType(type) {
        switch (type) {
            case 'weapon':
                this.color = '#ff6600';
                this.symbol = 'W';
                this.value = 1;
                break;
                
            case 'shield':
                this.color = '#00ffff';
                this.symbol = 'S';
                this.value = 1;
                break;
                
            case 'health':
                this.color = '#00ff00';
                this.symbol = 'H';
                this.value = 25;
                break;
                
            case 'score':
                this.color = '#ffff00';
                this.symbol = '$';
                this.value = 500;
                break;
                
            case 'multishot':
                this.color = '#ff00ff';
                this.symbol = 'M';
                this.value = 1;
                break;
                
            case 'speed':
                this.color = '#00ff88';
                this.symbol = 'SPD';
                this.value = 1;
                break;
                
            case 'bomb':
                this.color = '#ff0000';
                this.symbol = 'B';
                this.value = 1;
                break;
        }
    }
    
    update(deltaTime) {
        // 基础移动
        this.y += this.speed;
        
        // 旋转动画
        this.rotation += this.rotationSpeed;
        
        // 上下浮动
        this.pulseTimer += this.bobSpeed;
        
        // 发光效果
        this.glowIntensity += this.glowDirection * 0.02;
        if (this.glowIntensity >= 1) {
            this.glowIntensity = 1;
            this.glowDirection = -1;
        } else if (this.glowIntensity <= 0) {
            this.glowIntensity = 0;
            this.glowDirection = 1;
        }
        
        // 边界检查
        if (this.y > 650) {
            this.destroyed = true;
        }
    }
    
    apply(player) {
        switch (this.type) {
            case 'weapon':
                player.upgradeWeapon();
                this.showEffect('武器升级!');
                break;
                
            case 'shield':
                player.upgradeShield();
                this.showEffect('护盾增强!');
                break;
                
            case 'health':
                player.heal(this.value);
                this.showEffect(`生命 +${this.value}`);
                break;
                
            case 'score':
                // 分数奖励会在游戏主循环中处理
                this.showEffect(`分数 +${this.value}`);
                break;
                
            case 'multishot':
                // 临时多重射击效果
                this.applyMultishot(player);
                this.showEffect('多重射击!');
                break;
                
            case 'speed':
                // 临时速度提升
                this.applySpeedBoost(player);
                this.showEffect('速度提升!');
                break;
                
            case 'bomb':
                // 清屏炸弹
                this.applyBomb();
                this.showEffect('清屏炸弹!');
                break;
        }
    }
    
    applyMultishot(player) {
        // 临时增加武器等级
        const originalLevel = player.weaponLevel;
        player.weaponLevel = Math.min(5, player.weaponLevel + 2);
        
        // 10秒后恢复
        setTimeout(() => {
            player.weaponLevel = originalLevel;
        }, 10000);
    }
    
    applySpeedBoost(player) {
        // 临时提升速度
        const originalSpeed = player.speed;
        player.speed *= 1.5;
        
        // 8秒后恢复
        setTimeout(() => {
            player.speed = originalSpeed;
        }, 8000);
    }
    
    applyBomb() {
        // 这个效果需要在游戏主循环中处理
        // 标记需要触发清屏效果
        this.triggerBomb = true;
    }
    
    showEffect(text) {
        // 在道具位置显示效果文字
        // 这个效果需要在游戏主循环中处理
        this.effectText = text;
    }
    
    render(ctx) {
        if (this.destroyed) return;
        
        ctx.save();
        
        // 应用变换
        const bobY = Math.sin(this.pulseTimer) * this.bobAmount;
        ctx.translate(this.x + this.width/2, this.y + this.height/2 + bobY);
        ctx.rotate(this.rotation);
        
        // 绘制发光效果
        this.renderGlow(ctx);
        
        // 绘制道具主体
        this.renderPowerup(ctx);
        
        // 绘制符号
        this.renderSymbol(ctx);
        
        ctx.restore();
    }
    
    renderGlow(ctx) {
        const glowSize = this.width * (1 + this.glowIntensity * 0.5);
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, glowSize);
        gradient.addColorStop(0, this.color);
        gradient.addColorStop(1, 'transparent');
        
        ctx.save();
        ctx.globalAlpha = this.glowIntensity * 0.3;
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, glowSize, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
    
    renderPowerup(ctx) {
        // 绘制外框
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.strokeRect(-this.width/2, -this.height/2, this.width, this.height);
        
        // 绘制内部装饰
        ctx.fillStyle = this.color;
        ctx.globalAlpha = 0.3;
        ctx.fillRect(-this.width/2 + 2, -this.height/2 + 2, this.width - 4, this.height - 4);
        
        // 绘制角装饰
        ctx.globalAlpha = 1;
        const cornerSize = 4;
        ctx.fillStyle = this.color;
        
        // 四个角
        ctx.fillRect(-this.width/2, -this.height/2, cornerSize, cornerSize);
        ctx.fillRect(this.width/2 - cornerSize, -this.height/2, cornerSize, cornerSize);
        ctx.fillRect(-this.width/2, this.height/2 - cornerSize, cornerSize, cornerSize);
        ctx.fillRect(this.width/2 - cornerSize, this.height/2 - cornerSize, cornerSize, cornerSize);
    }
    
    renderSymbol(ctx) {
        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.symbol, 0, 0);
        ctx.restore();
    }
    
    getBounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }
}

// 道具效果文字类
window.EffectText = class EffectText {
    constructor(x, y, text, color = '#ffffff') {
        this.x = x;
        this.y = y;
        this.text = text;
        this.color = color;
        this.life = 60; // 1秒显示时间
        this.maxLife = 60;
        this.destroyed = false;
        this.vy = -2; // 向上飘动
        this.scale = 1;
    }
    
    update(deltaTime) {
        this.y += this.vy;
        this.vy *= 0.98; // 减速
        this.life--;
        
        // 缩放和透明度变化
        const lifeRatio = this.life / this.maxLife;
        this.scale = 0.5 + lifeRatio * 0.5;
        
        if (this.life <= 0) {
            this.destroyed = true;
        }
    }
    
    render(ctx) {
        if (this.destroyed) return;
        
        ctx.save();
        
        const alpha = this.life / this.maxLife;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = this.color;
        ctx.font = `bold ${16 * this.scale}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // 发光效果
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 5;
        
        ctx.fillText(this.text, this.x, this.y);
        
        ctx.restore();
    }
}

// 道具管理器
window.PowerupManager = class PowerupManager {
    constructor() {
        this.powerups = [];
        this.effectTexts = [];
        this.spawnTimer = 0;
        this.spawnInterval = 300; // 5秒生成间隔
    }
    
    update(deltaTime, game) {
        // 更新道具
        this.powerups.forEach(powerup => powerup.update(deltaTime));
        this.powerups = this.powerups.filter(powerup => !powerup.destroyed);
        
        // 更新效果文字
        this.effectTexts.forEach(text => text.update(deltaTime));
        this.effectTexts = this.effectTexts.filter(text => !text.destroyed);
        
        // 生成新道具
        this.spawnTimer++;
        if (this.spawnTimer >= this.spawnInterval) {
            this.spawnRandomPowerup();
            this.spawnTimer = 0;
        }
        
        // 处理炸弹效果
        this.handleBombEffect(game);
    }
    
    spawnRandomPowerup() {
        const types = ['weapon', 'shield', 'health', 'score', 'multishot', 'speed', 'bomb'];
        const weights = [0.15, 0.15, 0.2, 0.3, 0.08, 0.08, 0.04]; // 权重
        
        const type = this.weightedRandomChoice(types, weights);
        const x = Math.random() * 700 + 50;
        const y = -30;
        
        this.powerups.push(new Powerup(x, y, type));
    }
    
    weightedRandomChoice(items, weights) {
        const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
        let random = Math.random() * totalWeight;
        
        for (let i = 0; i < items.length; i++) {
            random -= weights[i];
            if (random <= 0) {
                return items[i];
            }
        }
        
        return items[items.length - 1];
    }
    
    spawnPowerup(x, y, type) {
        this.powerups.push(new Powerup(x, y, type));
    }
    
    addEffectText(x, y, text, color) {
        this.effectTexts.push(new EffectText(x, y, text, color));
    }
    
    handleBombEffect(game) {
        // 检查是否有炸弹道具被收集
        this.powerups.forEach(powerup => {
            if (powerup.triggerBomb) {
                // 清除所有敌机
                if (game.enemies) {
                    game.enemies.forEach(enemy => {
                        enemy.destroyed = true;
                        game.score += enemy.score;
                        game.createExplosion(enemy.x, enemy.y);
                    });
                }
                
                // 清除敌机子弹
                if (game.bullets) {
                    game.bullets = game.bullets.filter(bullet => bullet.owner !== 'enemy');
                }
                
                // 显示效果
                this.addEffectText(400, 300, '清屏炸弹!', '#ff0000');
                
                powerup.triggerBomb = false;
            }
        });
    }
    
    render(ctx) {
        // 绘制道具
        this.powerups.forEach(powerup => powerup.render(ctx));
        
        // 绘制效果文字
        this.effectTexts.forEach(text => text.render(ctx));
    }
    
    getPowerups() {
        return this.powerups;
    }
    
    clear() {
        this.powerups = [];
        this.effectTexts = [];
        this.spawnTimer = 0;
    }
}