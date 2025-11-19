window.Bullet = class Bullet {
    constructor(x, y, vx, vy, damage, owner, color = '#ffffff', piercing = false) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.damage = damage;
        this.owner = owner;
        this.color = color;
        this.piercing = piercing;
        this.destroyed = false;
        
        this.width = 4;
        this.height = 8;
        this.lifetime = 300; // 5秒生命周期（60fps）
        this.age = 0;
        
        // 视觉效果
        this.trail = [];
        this.maxTrailLength = 3;
    }
    
    update(deltaTime) {
        // 更新位置
        this.x += this.vx;
        this.y += this.vy;
        
        // 更新轨迹
        this.trail.push({x: this.x, y: this.y});
        if (this.trail.length > this.maxTrailLength) {
            this.trail.shift();
        }
        
        // 更新生命周期
        this.age++;
        
        // 检查边界
        if (this.x < -10 || this.x > 810 || this.y < -10 || this.y > 610) {
            this.destroyed = true;
        }
        
        // 检查生命周期
        if (this.age > this.lifetime) {
            this.destroyed = true;
        }
    }
    
    render(ctx) {
        if (this.destroyed) return;
        
        ctx.save();
        
        // 绘制轨迹
        this.renderTrail(ctx);
        
        // 绘制子弹主体
        this.renderBullet(ctx);
        
        ctx.restore();
    }
    
    renderTrail(ctx) {
        for (let i = 0; i < this.trail.length; i++) {
            const point = this.trail[i];
            const alpha = (i + 1) / this.trail.length * 0.5;
            const size = (i + 1) / this.trail.length * 3;
            
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = this.color;
            ctx.fillRect(point.x - size/2, point.y - size/2, size, size);
            ctx.restore();
        }
    }
    
    renderBullet(ctx) {
        const gradient = ctx.createLinearGradient(
            this.x, this.y - this.height/2,
            this.x, this.y + this.height/2
        );
        gradient.addColorStop(0, this.color);
        gradient.addColorStop(1, this.adjustColor(this.color, -50));
        
        ctx.fillStyle = gradient;
        
        if (this.owner === 'player') {
            // 玩家子弹 - 尖锐形状
            ctx.beginPath();
            ctx.moveTo(this.x, this.y - this.height/2);
            ctx.lineTo(this.x - this.width/2, this.y + this.height/2);
            ctx.lineTo(this.x + this.width/2, this.y + this.height/2);
            ctx.closePath();
            ctx.fill();
        } else {
            // 敌机子弹 - 圆形
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.width/2, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // 发光效果
        ctx.save();
        ctx.globalAlpha = 0.3;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.width, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
    
    adjustColor(color, amount) {
        // 简单的颜色调整函数
        const hex = color.replace('#', '');
        const r = Math.max(0, Math.min(255, parseInt(hex.substr(0, 2), 16) + amount));
        const g = Math.max(0, Math.min(255, parseInt(hex.substr(2, 2), 16) + amount));
        const b = Math.max(0, Math.min(255, parseInt(hex.substr(4, 2), 16) + amount));
        
        return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
    }
    
    getBounds() {
        return {
            x: this.x - this.width/2,
            y: this.y - this.height/2,
            width: this.width,
            height: this.height
        };
    }
}

// 特殊子弹类型
window.HomingBullet = class HomingBullet extends window.Bullet {
    constructor(x, y, target, damage, owner, color = '#ff00ff') {
        super(x, y, 0, -8, damage, owner, color);
        this.target = target;
        this.homingStrength = 0.1;
        this.maxTurnRate = 0.1;
    }
    
    update(deltaTime) {
        if (this.target && !this.target.destroyed) {
            // 计算朝向目标的方向
            const dx = this.target.x - this.x;
            const dy = this.target.y - this.y;
            const angle = Math.atan2(dy, dx);
            
            // 计算当前速度方向
            const currentAngle = Math.atan2(this.vy, this.vx);
            
            // 计算角度差
            let angleDiff = angle - currentAngle;
            if (angleDiff > Math.PI) angleDiff -= 2 * Math.PI;
            if (angleDiff < -Math.PI) angleDiff += 2 * Math.PI;
            
            // 限制转向速率
            angleDiff = Math.max(-this.maxTurnRate, Math.min(this.maxTurnRate, angleDiff));
            
            // 更新速度
            const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
            const newAngle = currentAngle + angleDiff;
            this.vx = Math.cos(newAngle) * speed;
            this.vy = Math.sin(newAngle) * speed;
        }
        
        super.update(deltaTime);
    }
}

window.LaserBullet = class LaserBullet extends window.Bullet {
    constructor(x, y, damage, owner) {
        super(x, y, 0, -15, damage, owner, '#00ff00');
        this.width = 6;
        this.height = 20;
        this.piercing = true;
    }
    
    render(ctx) {
        if (this.destroyed) return;
        
        // 绘制激光束
        const gradient = ctx.createLinearGradient(
            this.x, this.y - this.height,
            this.x, this.y + this.height
        );
        gradient.addColorStop(0, '#ffffff');
        gradient.addColorStop(0.5, this.color);
        gradient.addColorStop(1, '#ffffff');
        
        ctx.save();
        ctx.strokeStyle = gradient;
        ctx.lineWidth = this.width;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y - this.height);
        ctx.lineTo(this.x, this.y + this.height);
        ctx.stroke();
        
        // 发光效果
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 10;
        ctx.stroke();
        
        ctx.restore();
    }
}

window.SpreadBullet = class SpreadBullet extends window.Bullet {
    constructor(x, y, angle, damage, owner) {
        const vx = Math.sin(angle) * 6;
        const vy = -Math.cos(angle) * 6;
        super(x, y, vx, vy, damage, owner, '#ffff00');
        this.width = 5;
        this.height = 5;
    }
    
    render(ctx) {
        if (this.destroyed) return;
        
        ctx.save();
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.width/2, 0, Math.PI * 2);
        ctx.fill();
        
        // 星形效果
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const radius = i % 2 === 0 ? this.width : this.width / 2;
            const x = this.x + Math.cos(angle) * radius;
            const y = this.y + Math.sin(angle) * radius;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
        
        ctx.restore();
    }
}