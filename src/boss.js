window.Boss = class Boss {
    constructor(x, y, type = 'mini_boss') {
        this.x = x;
        this.y = y;
        this.type = type;
        this.destroyed = false;
        this.phase = 1;
        this.maxPhase = 3;
        
        // 基础属性
        this.health = 500;
        this.maxHealth = 500;
        this.speed = 1;
        this.score = 5000;
        
        // 尺寸
        this.width = 80;
        this.height = 80;
        
        // 射击系统
        this.shootCooldown = 0;
        this.shootPatterns = [];
        this.currentPattern = 0;
        this.patternTimer = 0;
        
        // 移动模式
        this.movePattern = 'sine';
        this.moveTimer = 0;
        this.targetX = x;
        this.targetY = y;
        
        // 外观
        this.bodyColor = '#8B0000';
        this.accentColor = '#FF4500';
        this.weaponColor = '#FF0000';
        
        // AI行为
        this.aiState = 'approach';
        this.aiTimer = 0;
        this.attackTimer = 0;
        
        // 特殊能力
        this.specialCooldown = 0;
        this.shieldActive = false;
        this.shieldHealth = 0;
        
        // 动画
        this.animFrame = 0;
        this.animSpeed = 0.05;
        
        this.setupBossType(type);
    }
    
    setupBossType(type) {
        switch (type) {
            case 'mini_boss':
                this.health = 500;
                this.maxHealth = 500;
                this.speed = 1.5;
                this.score = 5000;
                this.width = 80;
                this.height = 80;
                this.bodyColor = '#8B0000';
                this.setupMiniBossPatterns();
                break;
                
            case 'defense_boss':
                this.health = 800;
                this.maxHealth = 800;
                this.speed = 1;
                this.score = 8000;
                this.width = 100;
                this.height = 100;
                this.bodyColor = '#4B0082';
                this.accentColor = '#9370DB';
                this.shieldHealth = 200;
                this.setupDefenseBossPatterns();
                break;
                
            case 'final_boss':
                this.health = 1200;
                this.maxHealth = 1200;
                this.speed = 0.8;
                this.score = 15000;
                this.width = 120;
                this.height = 120;
                this.bodyColor = '#2F4F4F';
                this.accentColor = '#00CED1';
                this.maxPhase = 4;
                this.setupFinalBossPatterns();
                break;
        }
    }
    
    setupMiniBossPatterns() {
        this.shootPatterns = [
            {
                name: 'double_shot',
                cooldown: 60,
                bullets: [
                    { x: -20, y: 0, vx: 0, vy: 5, damage: 15 },
                    { x: 20, y: 0, vx: 0, vy: 5, damage: 15 }
                ]
            },
            {
                name: 'spread_shot',
                cooldown: 120,
                bullets: [
                    { x: 0, y: 0, vx: -1, vy: 4, damage: 12 },
                    { x: 0, y: 0, vx: 0, vy: 5, damage: 15 },
                    { x: 0, y: 0, vx: 1, vy: 4, damage: 12 }
                ]
            }
        ];
    }
    
    setupDefenseBossPatterns() {
        this.shootPatterns = [
            {
                name: 'shield_burst',
                cooldown: 180,
                bullets: []
            },
            {
                name: 'homing_shot',
                cooldown: 90,
                bullets: [
                    { x: 0, y: 0, vx: 0, vy: 3, damage: 20, homing: true }
                ]
            },
            {
                name: 'ring_shot',
                cooldown: 150,
                bullets: this.generateRingBullets(8, 3, 15)
            }
        ];
    }
    
    setupFinalBossPatterns() {
        this.shootPatterns = [
            {
                name: 'laser_beam',
                cooldown: 200,
                bullets: [
                    { x: 0, y: 0, vx: 0, vy: 8, damage: 25, laser: true }
                ]
            },
            {
                name: 'spiral_shot',
                cooldown: 120,
                bullets: this.generateSpiralBullets(12, 4, 18)
            },
            {
                name: 'multi_direction',
                cooldown: 100,
                bullets: this.generateMultiDirectionBullets(16, 3, 12)
            }
        ];
    }
    
    generateRingBullets(count, speed, damage) {
        const bullets = [];
        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2;
            bullets.push({
                x: 0,
                y: 0,
                vx: Math.sin(angle) * speed,
                vy: Math.cos(angle) * speed,
                damage: damage
            });
        }
        return bullets;
    }
    
    generateSpiralBullets(count, speed, damage) {
        const bullets = [];
        const spiralOffset = this.patternTimer * 0.1;
        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2 + spiralOffset;
            bullets.push({
                x: 0,
                y: 0,
                vx: Math.sin(angle) * speed,
                vy: Math.cos(angle) * speed,
                damage: damage
            });
        }
        return bullets;
    }
    
    generateMultiDirectionBullets(count, speed, damage) {
        const bullets = [];
        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2;
            bullets.push({
                x: 0,
                y: 0,
                vx: Math.sin(angle) * speed,
                vy: Math.cos(angle) * speed,
                damage: damage
            });
        }
        return bullets;
    }
    
    update(deltaTime, player, game) {
        this.aiTimer += deltaTime;
        this.attackTimer += deltaTime;
        this.animFrame += this.animSpeed;
        
        // 更新AI状态
        this.updateAI(player);
        
        // 执行移动
        this.executeMovement();
        
        // 执行攻击
        this.executeAttack(game.bullets, player);
        
        // 更新特殊能力
        this.updateSpecialAbilities();
        
        // 检查生命值和阶段转换
        this.checkPhaseTransition();
        
        // 检查边界
        this.constrainToBounds();
        
        // 检查销毁
        if (this.health <= 0) {
            this.destroyed = true;
        }
    }
    
    updateAI(player) {
        switch (this.aiState) {
            case 'approach':
                if (this.y >= 100) {
                    this.aiState = 'combat';
                    this.targetY = 150;
                }
                break;
                
            case 'combat':
                // 根据玩家位置调整
                if (player) {
                    this.targetX = player.x;
                    this.targetX = Math.max(100, Math.min(700, this.targetX));
                }
                
                // 随机移动模式
                if (this.aiTimer % 300 === 0) {
                    this.movePattern = ['sine', 'circle', 'figure8'][Math.floor(Math.random() * 3)];
                }
                break;
                
            case 'enraged':
                // 最终阶段，更激进的移动
                this.speed = this.speed * 1.5;
                if (player) {
                    this.targetX = player.x + Math.sin(this.aiTimer * 0.02) * 100;
                }
                break;
        }
    }
    
    executeMovement() {
        switch (this.movePattern) {
            case 'sine':
                this.x += Math.sin(this.moveTimer * 0.01) * 2;
                this.y = this.targetY + Math.sin(this.moveTimer * 0.005) * 50;
                break;
                
            case 'circle':
                this.x = this.targetX + Math.cos(this.moveTimer * 0.008) * 80;
                this.y = this.targetY + Math.sin(this.moveTimer * 0.008) * 60;
                break;
                
            case 'figure8':
                this.x = this.targetX + Math.sin(this.moveTimer * 0.01) * 100;
                this.y = this.targetY + Math.sin(this.moveTimer * 0.02) * 40;
                break;
                
            default:
                // 向目标位置移动
                const dx = this.targetX - this.x;
                const dy = this.targetY - this.y;
                this.x += dx * 0.02;
                this.y += dy * 0.02;
        }
        
        this.moveTimer++;
    }
    
    executeAttack(bullets, player) {
        if (this.shootCooldown > 0) {
            this.shootCooldown--;
            return;
        }
        
        // 选择攻击模式
        const pattern = this.shootPatterns[this.currentPattern];
        if (!pattern) return;
        
        // 执行攻击
        this.performPatternAttack(pattern, bullets, player);
        
        // 切换到下一个模式
        this.currentPattern = (this.currentPattern + 1) % this.shootPatterns.length;
        this.shootCooldown = pattern.cooldown;
    }
    
    performPatternAttack(pattern, bullets, player) {
        if (pattern.name === 'shield_burst' && this.shieldActive) {
            // 护盾爆裂攻击
            const burstBullets = this.generateRingBullets(12, 4, 20);
            this.createBulletPattern(burstBullets, bullets);
            this.shieldActive = false;
            this.shieldHealth = 0;
            return;
        }
        
        // 普通攻击模式
        this.createBulletPattern(pattern.bullets, bullets, player);
    }
    
    createBulletPattern(bulletPattern, bullets, player = null) {
        bulletPattern.forEach(pattern => {
            let bullet;
            
            if (pattern.homing && player) {
                bullet = new HomingBullet(
                    this.x + this.width/2 + pattern.x,
                    this.y + this.height/2 + pattern.y,
                    player,
                    pattern.damage,
                    'enemy',
                    '#ff00ff'
                );
            } else if (pattern.laser) {
                bullet = new LaserBullet(
                    this.x + this.width/2 + pattern.x,
                    this.y + this.height/2 + pattern.y,
                    pattern.damage,
                    'enemy'
                );
            } else {
                bullet = new Bullet(
                    this.x + this.width/2 + pattern.x,
                    this.y + this.height/2 + pattern.y,
                    pattern.vx,
                    pattern.vy,
                    pattern.damage,
                    'enemy',
                    this.weaponColor
                );
            }
            
            bullets.push(bullet);
        });
    }
    
    updateSpecialAbilities() {
        if (this.specialCooldown > 0) {
            this.specialCooldown--;
        }
        
        // 防御Boss的护盾恢复
        if (this.type === 'defense_boss' && this.specialCooldown === 0 && this.shieldHealth <= 0) {
            this.shieldHealth = 100;
            this.shieldActive = true;
            this.specialCooldown = 600; // 10秒冷却
        }
    }
    
    checkPhaseTransition() {
        const healthPercent = this.health / this.maxHealth;
        const newPhase = Math.ceil((1 - healthPercent) * this.maxPhase) + 1;
        
        if (newPhase > this.phase) {
            this.phase = newPhase;
            this.onPhaseTransition();
        }
    }
    
    onPhaseTransition() {
        console.log(`Boss进入第 ${this.phase} 阶段`);
        
        // 阶段转换效果
        switch (this.phase) {
            case 2:
                // 第二阶段 - 增加攻击频率
                this.shootPatterns.forEach(pattern => {
                    pattern.cooldown = Math.floor(pattern.cooldown * 0.8);
                });
                break;
                
            case 3:
                // 第三阶段 - 更激进
                this.speed *= 1.3;
                this.aiState = 'enraged';
                break;
                
            case 4:
                // 最终阶段（仅最终Boss）
                if (this.type === 'final_boss') {
                    this.shootPatterns.push({
                        name: 'chaos_shot',
                        cooldown: 80,
                        bullets: this.generateRingBullets(20, 5, 25)
                    });
                }
                break;
        }
    }
    
    constrainToBounds() {
        this.x = Math.max(50, Math.min(750 - this.width, this.x));
        this.y = Math.max(50, Math.min(300, this.y));
    }
    
    takeDamage(damage) {
        // 先扣除护盾
        if (this.shieldHealth > 0) {
            this.shieldHealth -= damage;
            if (this.shieldHealth <= 0) {
                const remainingDamage = -this.shieldHealth;
                this.shieldHealth = 0;
                this.health -= remainingDamage;
            }
        } else {
            this.health -= damage;
        }
        
        // 受伤效果
        this.createDamageEffect();
    }
    
    createDamageEffect() {
        // 在Boss位置创建伤害特效
        // 这个效果需要在游戏主循环中处理
        this.showDamageEffect = true;
    }
    
    render(ctx) {
        if (this.destroyed) return;
        
        ctx.save();
        
        // 受伤闪烁效果
        if (this.showDamageEffect && Math.floor(this.aiTimer / 5) % 2) {
            ctx.globalAlpha = 0.7;
        }
        
        // 绘制护盾
        if (this.shieldHealth > 0) {
            this.renderShield(ctx);
        }
        
        // 绘制Boss主体
        this.renderBossBody(ctx);
        
        // 绘制武器系统
        this.renderWeapons(ctx);
        
        // 绘制生命值条
        this.renderHealthBar(ctx);
        
        // 绘制阶段指示器
        this.renderPhaseIndicator(ctx);
        
        ctx.restore();
        
        this.showDamageEffect = false;
    }
    
    renderShield(ctx) {
        const shieldAlpha = this.shieldHealth / (this.type === 'defense_boss' ? 200 : 100);
        ctx.save();
        ctx.globalAlpha = shieldAlpha * 0.6;
        ctx.strokeStyle = '#00ffff';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(this.x + this.width/2, this.y + this.height/2, this.width/2 + 15, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }
    
    renderBossBody(ctx) {
        const centerX = this.x + this.width/2;
        const centerY = this.y + this.height/2;
        
        // 主体
        ctx.fillStyle = this.bodyColor;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // 装饰细节
        ctx.fillStyle = this.accentColor;
        ctx.fillRect(centerX - 10, this.y + 10, 20, this.height - 20);
        ctx.fillRect(this.x + 10, centerY - 10, this.width - 20, 20);
        
        // 核心
        const coreSize = 15 + Math.sin(this.animFrame) * 3;
        ctx.fillStyle = this.weaponColor;
        ctx.beginPath();
        ctx.arc(centerX, centerY, coreSize/2, 0, Math.PI * 2);
        ctx.fill();
        
        // 阶段特效
        if (this.phase >= 3) {
            ctx.strokeStyle = this.accentColor;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(centerX, centerY, this.width/2 + 10, 0, Math.PI * 2);
            ctx.stroke();
        }
    }
    
    renderWeapons(ctx) {
        const weaponPositions = this.getWeaponPositions();
        
        weaponPositions.forEach(pos => {
            ctx.fillStyle = this.weaponColor;
            ctx.fillRect(pos.x - 3, pos.y - 3, 6, 6);
            
            // 武器发光效果
            ctx.save();
            ctx.globalAlpha = 0.5;
            ctx.fillStyle = this.weaponColor;
            ctx.beginPath();
            ctx.arc(pos.x, pos.y, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });
    }
    
    getWeaponPositions() {
        const positions = [];
        const centerX = this.x + this.width/2;
        const centerY = this.y + this.height/2;
        
        switch (this.type) {
            case 'mini_boss':
                positions.push(
                    { x: centerX - 25, y: centerY + 30 },
                    { x: centerX + 25, y: centerY + 30 }
                );
                break;
                
            case 'defense_boss':
                for (let i = 0; i < 6; i++) {
                    const angle = (i / 6) * Math.PI * 2;
                    positions.push({
                        x: centerX + Math.cos(angle) * 35,
                        y: centerY + Math.sin(angle) * 35
                    });
                }
                break;
                
            case 'final_boss':
                positions.push(
                    { x: centerX - 30, y: centerY + 40 },
                    { x: centerX - 15, y: centerY + 45 },
                    { x: centerX, y: centerY + 50 },
                    { x: centerX + 15, y: centerY + 45 },
                    { x: centerX + 30, y: centerY + 40 }
                );
                break;
        }
        
        return positions;
    }
    
    renderHealthBar(ctx) {
        const barWidth = this.width;
        const barHeight = 8;
        const barY = this.y - 20;
        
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
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x, barY, barWidth, barHeight);
        
        // Boss名称
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(this.getBossName(), this.x + this.width/2, barY - 5);
    }
    
    renderPhaseIndicator(ctx) {
        const indicatorSize = 8;
        const spacing = 12;
        const startX = this.x + this.width/2 - (this.maxPhase * spacing) / 2;
        const y = this.y - 35;
        
        for (let i = 0; i < this.maxPhase; i++) {
            ctx.save();
            
            if (i < this.phase) {
                ctx.fillStyle = this.accentColor;
                ctx.globalAlpha = 1;
            } else {
                ctx.strokeStyle = this.accentColor;
                ctx.globalAlpha = 0.5;
            }
            
            ctx.beginPath();
            ctx.arc(startX + i * spacing, y, indicatorSize/2, 0, Math.PI * 2);
            
            if (i < this.phase) {
                ctx.fill();
            } else {
                ctx.stroke();
            }
            
            ctx.restore();
        }
    }
    
    getBossName() {
        switch (this.type) {
            case 'mini_boss': return '精英战机';
            case 'defense_boss': return '防御堡垒';
            case 'final_boss': return '总司令';
            default: return 'Boss';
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