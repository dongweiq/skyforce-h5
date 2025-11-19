window.Player = class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 40;
        this.height = 50;
        this.speed = 5;
        this.health = 100;
        this.maxHealth = 100;
        
        this.weaponLevel = 1;
        this.shieldLevel = 0;
        this.shieldHealth = 0;
        this.maxShieldHealth = 0;
        
        this.shootCooldown = 0;
        this.maxShootCooldown = 8;
        this.invulnerable = false;
        this.invulnerableTime = 0;
        
        this.animFrame = 0;
        this.animSpeed = 0.2;
        
        this.destroyed = false;
        
        // 飞机外观参数
        this.bodyColor = '#0099ff';
        this.wingColor = '#0066cc';
        this.cockpitColor = '#00ffff';
        this.engineColor = '#ff6600';
    }
    
    update(deltaTime, keys) {
        this.handleInput(keys);
        this.updateShootCooldown();
        this.updateInvulnerability(deltaTime);
        this.updateAnimation(deltaTime);
        this.constrainToBounds();
    }
    
    handleInput(keys) {
        let dx = 0;
        let dy = 0;
        
        // 方向键控制
        if (keys['ArrowLeft'] || keys['KeyA']) {
            dx -= this.speed;
        }
        if (keys['ArrowRight'] || keys['KeyD']) {
            dx += this.speed;
        }
        if (keys['ArrowUp'] || keys['KeyW']) {
            dy -= this.speed;
        }
        if (keys['ArrowDown'] || keys['KeyS']) {
            dy += this.speed;
        }
        
        // 对角线移动速度调整
        if (dx !== 0 && dy !== 0) {
            dx *= 0.707; // sqrt(2)/2
            dy *= 0.707;
        }
        
        this.x += dx;
        this.y += dy;
    }
    
    updateShootCooldown() {
        if (this.shootCooldown > 0) {
            this.shootCooldown--;
        }
    }
    
    updateInvulnerability(deltaTime) {
        if (this.invulnerable) {
            this.invulnerableTime -= deltaTime;
            if (this.invulnerableTime <= 0) {
                this.invulnerable = false;
            }
        }
    }
    
    updateAnimation(deltaTime) {
        this.animFrame += this.animSpeed;
        if (this.animFrame >= 4) {
            this.animFrame = 0;
        }
    }
    
    constrainToBounds() {
        const margin = 20;
        this.x = Math.max(margin, Math.min(800 - this.width - margin, this.x));
        this.y = Math.max(margin, Math.min(600 - this.height - margin, this.y));
    }
    
    shoot(bullets) {
        if (this.shootCooldown <= 0 && !this.destroyed) {
            this.performShoot(bullets);
            this.shootCooldown = this.maxShootCooldown;
        }
    }
    
    performShoot(bullets) {
        const bulletSpeed = 8;
        const bulletDamage = 10 + (this.weaponLevel - 1) * 5;
        
        switch (this.weaponLevel) {
            case 1:
                // 单发子弹
                bullets.push(new Bullet(
                    this.x + this.width / 2 - 2,
                    this.y,
                    0,
                    -bulletSpeed,
                    bulletDamage,
                    'player',
                    '#00ffff'
                ));
                break;
                
            case 2:
                // 双发子弹
                bullets.push(new Bullet(
                    this.x + this.width / 2 - 10,
                    this.y,
                    0,
                    -bulletSpeed,
                    bulletDamage,
                    'player',
                    '#00ffff'
                ));
                bullets.push(new Bullet(
                    this.x + this.width / 2 + 6,
                    this.y,
                    0,
                    -bulletSpeed,
                    bulletDamage,
                    'player',
                    '#00ffff'
                ));
                break;
                
            case 3:
                // 三发扇形子弹
                bullets.push(new Bullet(
                    this.x + this.width / 2 - 2,
                    this.y,
                    0,
                    -bulletSpeed,
                    bulletDamage,
                    'player',
                    '#00ffff'
                ));
                bullets.push(new Bullet(
                    this.x + this.width / 2 - 2,
                    this.y,
                    -0.5,
                    -bulletSpeed * 0.9,
                    bulletDamage,
                    'player',
                    '#00ffff'
                ));
                bullets.push(new Bullet(
                    this.x + this.width / 2 - 2,
                    this.y,
                    0.5,
                    -bulletSpeed * 0.9,
                    bulletDamage,
                    'player',
                    '#00ffff'
                ));
                break;
                
            case 4:
                // 五发扇形子弹
                for (let i = -2; i <= 2; i++) {
                    const angle = i * 0.3;
                    const speed = bulletSpeed * (1 - Math.abs(angle) * 0.2);
                    bullets.push(new Bullet(
                        this.x + this.width / 2 - 2,
                        this.y,
                        angle,
                        -speed,
                        bulletDamage,
                        'player',
                        '#ff6600'
                    ));
                }
                break;
                
            case 5:
                // 激光武器
                bullets.push(new Bullet(
                    this.x + this.width / 2 - 2,
                    this.y,
                    0,
                    -bulletSpeed * 1.5,
                    bulletDamage * 2,
                    'player',
                    '#ff00ff',
                    true // 穿透
                ));
                break;
        }
    }
    
    takeDamage(damage) {
        if (this.invulnerable || this.destroyed) {
            return;
        }
        
        // 先扣除护盾
        if (this.shieldHealth > 0) {
            this.shieldHealth -= damage;
            if (this.shieldHealth < 0) {
                const remainingDamage = -this.shieldHealth;
                this.shieldHealth = 0;
                this.health -= remainingDamage;
            }
        } else {
            this.health -= damage;
        }
        
        // 设置无敌时间
        this.invulnerable = true;
        this.invulnerableTime = 1000; // 1秒无敌时间
        
        if (this.health <= 0) {
            this.health = 0;
            this.destroyed = true;
        }
    }
    
    heal(amount) {
        this.health = Math.min(this.maxHealth, this.health + amount);
    }
    
    upgradeWeapon() {
        this.weaponLevel = Math.min(5, this.weaponLevel + 1);
    }
    
    upgradeShield() {
        this.shieldLevel = Math.min(3, this.shieldLevel + 1);
        this.maxShieldHealth = this.shieldLevel * 25;
        this.shieldHealth = this.maxShieldHealth;
    }
    
    respawn() {
        this.health = this.maxHealth;
        this.shieldHealth = this.maxShieldHealth;
        this.x = 400; // 重置位置
        this.y = 500;
        this.invulnerable = true;
        this.invulnerableTime = 2000; // 2秒无敌时间
        this.destroyed = false;
    }
    
    render(ctx) {
        if (this.destroyed) return;
        
        ctx.save();
        
        // 无敌时闪烁效果
        if (this.invulnerable && Math.floor(this.invulnerableTime / 100) % 2) {
            ctx.globalAlpha = 0.5;
        }
        
        // 绘制护盾
        if (this.shieldHealth > 0) {
            this.renderShield(ctx);
        }
        
        // 绘制飞机主体
        this.renderPlane(ctx);
        
        // 绘制引擎火焰
        this.renderEngineFlame(ctx);
        
        ctx.restore();
    }
    
    renderPlane(ctx) {
        const centerX = this.x + this.width / 2;
        const centerY = this.y + this.height / 2;
        
        // 机身
        ctx.fillStyle = this.bodyColor;
        ctx.fillRect(centerX - 4, this.y, 8, this.height);
        
        // 机翼
        ctx.fillStyle = this.wingColor;
        ctx.fillRect(this.x, centerY - 10, this.width, 20);
        
        // 驾驶舱
        ctx.fillStyle = this.cockpitColor;
        ctx.fillRect(centerX - 6, this.y + 5, 12, 15);
        
        // 机头
        ctx.fillStyle = this.cockpitColor;
        ctx.beginPath();
        ctx.moveTo(centerX, this.y);
        ctx.lineTo(centerX - 8, this.y + 15);
        ctx.lineTo(centerX + 8, this.y + 15);
        ctx.closePath();
        ctx.fill();
        
        // 武器挂载点（根据武器等级）
        if (this.weaponLevel >= 2) {
            ctx.fillStyle = '#ff6600';
            ctx.fillRect(this.x + 5, centerY - 15, 4, 8);
            ctx.fillRect(this.x + this.width - 9, centerY - 15, 4, 8);
        }
        
        if (this.weaponLevel >= 4) {
            ctx.fillRect(this.x + 15, centerY - 20, 3, 6);
            ctx.fillRect(this.x + this.width - 18, centerY - 20, 3, 6);
        }
    }
    
    renderShield(ctx) {
        const shieldAlpha = this.shieldHealth / this.maxShieldHealth;
        ctx.save();
        ctx.globalAlpha = shieldAlpha * 0.6;
        ctx.strokeStyle = '#00ffff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(this.x + this.width / 2, this.y + this.height / 2, 35, 0, Math.PI * 2);
        ctx.stroke();
        
        // 护盾能量条
        ctx.fillStyle = '#00ffff';
        ctx.fillRect(this.x, this.y - 10, this.width * shieldAlpha, 3);
        ctx.restore();
    }
    
    renderEngineFlame(ctx) {
        const flameSize = 3 + Math.sin(this.animFrame) * 2;
        
        // 左引擎
        ctx.fillStyle = this.engineColor;
        ctx.fillRect(this.x + 8, this.y + this.height, 6, flameSize);
        ctx.fillRect(this.x + 8, this.y + this.height + flameSize, 4, flameSize * 0.7);
        
        // 右引擎
        ctx.fillRect(this.x + this.width - 14, this.y + this.height, 6, flameSize);
        ctx.fillRect(this.x + this.width - 12, this.y + this.height + flameSize, 4, flameSize * 0.7);
        
        // 中央引擎（高级武器时）
        if (this.weaponLevel >= 3) {
            ctx.fillRect(this.x + this.width / 2 - 3, this.y + this.height, 6, flameSize * 1.2);
        }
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