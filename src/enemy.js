window.Enemy = class Enemy {
    constructor(x, y, type = 'basic') {
        this.x = x;
        this.y = y;
        this.type = type;
        this.destroyed = false;
        this.health = 20;
        this.maxHealth = 20;
        this.speed = 2;
        this.score = 100;
        
        // 射击相关
        this.shootCooldown = 0;
        this.maxShootCooldown = 120;
        this.bulletDamage = 10;
        
        // 外观
        this.width = 30;
        this.height = 30;
        this.bodyColor = '#ff4444';
        this.wingColor = '#cc0000';
        this.cockpitColor = '#ff6666';
        
        // AI行为
        this.aiType = 'straight'; // straight, sine, dive, circle
        this.aiTimer = 0;
        this.aiParameter = 0;
        
        // 动画
        this.animFrame = 0;
        this.animSpeed = 0.1;
        
        this.setupType(type);
    }
    
    setupType(type) {
        switch (type) {
            case 'basic':
                this.health = 20;
                this.maxHealth = 20;
                this.speed = 2;
                this.score = 100;
                this.aiType = 'straight';
                this.bodyColor = '#ff4444';
                break;
                
            case 'fast':
                this.health = 15;
                this.maxHealth = 15;
                this.speed = 4;
                this.score = 150;
                this.aiType = 'sine';
                this.bodyColor = '#ff8844';
                this.maxShootCooldown = 80;
                break;
                
            case 'heavy':
                this.health = 50;
                this.maxHealth = 50;
                this.speed = 1;
                this.score = 300;
                this.aiType = 'straight';
                this.bodyColor = '#884444';
                this.width = 40;
                this.height = 40;
                this.bulletDamage = 20;
                break;
                
            case 'dive':
                this.health = 25;
                this.maxHealth = 25;
                this.speed = 3;
                this.score = 200;
                this.aiType = 'dive';
                this.bodyColor = '#ff44ff';
                break;
                
            case 'circle':
                this.health = 30;
                this.maxHealth = 30;
                this.speed = 2.5;
                this.score = 250;
                this.aiType = 'circle';
                this.bodyColor = '#44ff44';
                break;
        }
    }
    
    update(deltaTime) {
        this.aiTimer += deltaTime;
        this.animFrame += this.animSpeed;
        
        // 执行AI行为
        this.executeAI();
        
        // 更新射击冷却
        if (this.shootCooldown > 0) {
            this.shootCooldown--;
        }
        
        // 检查边界
        if (this.y > 650) {
            this.destroyed = true;
        }
        
        // 检查生命值
        if (this.health <= 0) {
            this.destroyed = true;
        }
    }
    
    executeAI() {
        switch (this.aiType) {
            case 'straight':
                this.y += this.speed;
                break;
                
            case 'sine':
                this.y += this.speed;
                this.x += Math.sin(this.aiTimer * 0.01) * 2;
                break;
                
            case 'dive':
                if (this.y < 200) {
                    this.y += this.speed;
                } else {
                    // 俯冲攻击
                    this.y += this.speed * 1.5;
                    this.x += Math.sin(this.aiTimer * 0.02) * 3;
                }
                break;
                
            case 'circle':
                this.y += this.speed * 0.5;
                this.x += Math.cos(this.aiTimer * 0.01) * 2;
                break;
        }
    }
    
    shoot(bullets, target = null) {
        if (this.shootCooldown <= 0 && !this.destroyed) {
            this.performShoot(bullets, target);
            this.shootCooldown = this.maxShootCooldown;
        }
    }
    
    performShoot(bullets, target) {
        // 基础射击模式 - 向下直射
        bullets.push(new Bullet(
            this.x + this.width / 2 - 2,
            this.y + this.height,
            0,
            4,
            this.bulletDamage,
            'enemy',
            '#ff0000'
        ));
        
        // 根据敌机类型添加特殊射击模式
        switch (this.type) {
            case 'fast':
                // 快速敌机 - 双发子弹
                bullets.push(new Bullet(
                    this.x + this.width / 2 - 8,
                    this.y + this.height,
                    0,
                    4,
                    this.bulletDamage,
                    'enemy',
                    '#ff8800'
                ));
                bullets.push(new Bullet(
                    this.x + this.width / 2 + 4,
                    this.y + this.height,
                    0,
                    4,
                    this.bulletDamage,
                    'enemy',
                    '#ff8800'
                ));
                break;
                
            case 'heavy':
                // 重型敌机 - 扇形射击
                for (let i = -1; i <= 1; i++) {
                    bullets.push(new Bullet(
                        this.x + this.width / 2 - 2,
                        this.y + this.height,
                        i * 0.3,
                        4,
                        this.bulletDamage,
                        'enemy',
                        '#ff4400'
                    ));
                }
                break;
                
            case 'circle':
                // 环形敌机 - 环形射击
                for (let i = 0; i < 8; i++) {
                    const angle = (i / 8) * Math.PI * 2;
                    bullets.push(new Bullet(
                        this.x + this.width / 2,
                        this.y + this.height / 2,
                        Math.sin(angle) * 2,
                        Math.cos(angle) * 2,
                        this.bulletDamage,
                        'enemy',
                        '#44ff44'
                    ));
                }
                break;
        }
    }
    
    takeDamage(damage) {
        this.health -= damage;
        if (this.health <= 0) {
            this.health = 0;
            this.destroyed = true;
        }
    }
    
    render(ctx) {
        if (this.destroyed) return;
        
        ctx.save();
        
        // 绘制敌机主体
        this.renderPlane(ctx);
        
        // 绘制生命值条
        this.renderHealthBar(ctx);
        
        ctx.restore();
    }
    
    renderPlane(ctx) {
        const centerX = this.x + this.width / 2;
        const centerY = this.y + this.height / 2;
        
        // 机身
        ctx.fillStyle = this.bodyColor;
        ctx.fillRect(centerX - 6, this.y, 12, this.height);
        
        // 机翼
        ctx.fillStyle = this.wingColor;
        ctx.fillRect(this.x, centerY - 8, this.width, 16);
        
        // 驾驶舱
        ctx.fillStyle = this.cockpitColor;
        ctx.fillRect(centerX - 4, this.y + this.height - 12, 8, 8);
        
        // 引擎
        ctx.fillStyle = '#ff0000';
        ctx.fillRect(centerX - 8, this.y - 5, 6, 5);
        ctx.fillRect(centerX + 2, this.y - 5, 6, 5);
        
        // 特殊效果
        if (this.type === 'circle') {
            // 旋转环
            ctx.strokeStyle = '#44ff44';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(centerX, centerY, this.width/2 + 5, 0, Math.PI * 2);
            ctx.stroke();
        }
        
        if (this.type === 'fast') {
            // 速度线
            ctx.strokeStyle = '#ffaa00';
            ctx.lineWidth = 1;
            for (let i = 0; i < 3; i++) {
                ctx.beginPath();
                ctx.moveTo(this.x + i * 10, this.y - 10);
                ctx.lineTo(this.x + i * 10, this.y - 15);
                ctx.stroke();
            }
        }
    }
    
    renderHealthBar(ctx) {
        if (this.health < this.maxHealth) {
            const barWidth = this.width;
            const barHeight = 4;
            const barY = this.y - 10;
            
            // 背景
            ctx.fillStyle = '#333333';
            ctx.fillRect(this.x, barY, barWidth, barHeight);
            
            // 生命值
            const healthPercent = this.health / this.maxHealth;
            const healthColor = healthPercent > 0.6 ? '#00ff00' : 
                              healthPercent > 0.3 ? '#ffff00' : '#ff0000';
            
            ctx.fillStyle = healthColor;
            ctx.fillRect(this.x, barY, barWidth * healthPercent, barHeight);
            
            // 边框
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1;
            ctx.strokeRect(this.x, barY, barWidth, barHeight);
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

// 敌机编队类
window.EnemyFormation = class EnemyFormation {
    constructor(type, count, pattern = 'line') {
        this.type = type;
        this.count = count;
        this.pattern = pattern;
        this.enemies = [];
        this.formationCenter = { x: 400, y: -50 };
        this.formed = false;
        this.moveTimer = 0;
    }
    
    createFormation() {
        this.enemies = [];
        
        switch (this.pattern) {
            case 'line':
                for (let i = 0; i < this.count; i++) {
                    const x = this.formationCenter.x + (i - this.count/2) * 60;
                    const y = this.formationCenter.y;
                    this.enemies.push(new Enemy(x, y, this.type));
                }
                break;
                
            case 'v_formation':
                for (let i = 0; i < this.count; i++) {
                    const row = Math.floor(i / 2);
                    const side = i % 2;
                    const x = this.formationCenter.x + (side === 0 ? -row : row) * 50;
                    const y = this.formationCenter.y + row * 40;
                    this.enemies.push(new Enemy(x, y, this.type));
                }
                break;
                
            case 'circle':
                const radius = 100;
                for (let i = 0; i < this.count; i++) {
                    const angle = (i / this.count) * Math.PI * 2;
                    const x = this.formationCenter.x + Math.cos(angle) * radius;
                    const y = this.formationCenter.y + Math.sin(angle) * radius;
                    this.enemies.push(new Enemy(x, y, this.type));
                }
                break;
        }
    }
    
    update(deltaTime, bullets, player) {
        this.moveTimer += deltaTime;
        
        // 编队移动逻辑
        if (!this.formed) {
            // 形成编队
            let allFormed = true;
            this.enemies.forEach(enemy => {
                if (enemy.y < this.formationCenter.y + 100) {
                    enemy.y += 2;
                    allFormed = false;
                }
            });
            this.formed = allFormed;
        } else {
            // 编队整体移动
            this.formationCenter.x += Math.sin(this.moveTimer * 0.01) * 2;
            
            this.enemies.forEach((enemy, index) => {
                if (!enemy.destroyed) {
                    // 根据编队模式调整位置
                    this.updateFormationPosition(enemy, index);
                    
                    // 射击逻辑
                    if (player && Math.random() < 0.01) {
                        enemy.shoot(bullets, player);
                    }
                }
            });
        }
        
        // 更新敌机
        this.enemies.forEach(enemy => enemy.update(deltaTime));
        
        // 移除被摧毁的敌机
        this.enemies = this.enemies.filter(enemy => !enemy.destroyed);
    }
    
    updateFormationPosition(enemy, index) {
        switch (this.pattern) {
            case 'line':
                enemy.x = this.formationCenter.x + (index - this.count/2) * 60;
                break;
                
            case 'v_formation':
                const row = Math.floor(index / 2);
                const side = index % 2;
                enemy.x = this.formationCenter.x + (side === 0 ? -row : row) * 50;
                break;
                
            case 'circle':
                const angle = (index / this.count) * Math.PI * 2 + this.moveTimer * 0.005;
                const radius = 100;
                enemy.x = this.formationCenter.x + Math.cos(angle) * radius;
                enemy.y = this.formationCenter.y + Math.sin(angle) * radius;
                break;
        }
    }
    
    render(ctx) {
        this.enemies.forEach(enemy => enemy.render(ctx));
    }
    
    isDestroyed() {
        return this.enemies.length === 0;
    }
    
    getEnemies() {
        return this.enemies;
    }
}