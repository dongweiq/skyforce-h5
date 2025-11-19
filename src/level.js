window.LevelManager = class LevelManager {
    constructor() {
        this.currentLevel = 1;
        this.maxLevel = 5;
        this.levelProgress = 0;
        this.enemiesSpawned = 0;
        this.enemiesToSpawn = 0;
        this.spawnTimer = 0;
        this.spawnDelay = 60;
        this.waveNumber = 0;
        this.currentWave = null;
        this.levelComplete = false;
        
        // 关卡配置
        this.levelConfigs = this.createLevelConfigs();
    }
    
    createLevelConfigs() {
        return {
            1: {
                name: '训练关',
                description: '基础训练，熟悉操作',
                waves: [
                    {
                        type: 'basic_wave',
                        enemyType: 'basic',
                        count: 8,
                        pattern: 'line',
                        spawnDelay: 30
                    },
                    {
                        type: 'mixed_wave',
                        enemyTypes: ['basic', 'fast'],
                        counts: [5, 3],
                        spawnDelay: 45
                    }
                ],
                boss: null,
                backgroundSpeed: 1,
                powerupFrequency: 0.15
            },
            
            2: {
                name: '沙漠峡谷',
                description: '敌机开始多样化',
                waves: [
                    {
                        type: 'fast_wave',
                        enemyType: 'fast',
                        count: 10,
                        pattern: 'sine',
                        spawnDelay: 25
                    },
                    {
                        type: 'heavy_wave',
                        enemyType: 'heavy',
                        count: 4,
                        pattern: 'straight',
                        spawnDelay: 60
                    },
                    {
                        type: 'formation_wave',
                        enemyType: 'basic',
                        count: 12,
                        pattern: 'v_formation',
                        spawnDelay: 40
                    }
                ],
                boss: null,
                backgroundSpeed: 1.2,
                powerupFrequency: 0.12
            },
            
            3: {
                name: '敌军基地',
                description: '遭遇更强大的敌人',
                waves: [
                    {
                        type: 'dive_wave',
                        enemyType: 'dive',
                        count: 8,
                        pattern: 'dive',
                        spawnDelay: 35
                    },
                    {
                        type: 'circle_wave',
                        enemyType: 'circle',
                        count: 6,
                        pattern: 'circle',
                        spawnDelay: 50
                    },
                    {
                        type: 'mixed_heavy_wave',
                        enemyTypes: ['heavy', 'fast'],
                        counts: [3, 6],
                        spawnDelay: 30
                    }
                ],
                boss: 'mini_boss',
                backgroundSpeed: 1.5,
                powerupFrequency: 0.1
            },
            
            4: {
                name: '空中堡垒',
                description: '攻击敌军空中要塞',
                waves: [
                    {
                        type: 'elite_wave',
                        enemyType: 'circle',
                        count: 15,
                        pattern: 'circle',
                        spawnDelay: 20
                    },
                    {
                        type: 'heavy_formation',
                        enemyType: 'heavy',
                        count: 8,
                        pattern: 'line',
                        spawnDelay: 45
                    },
                    {
                        type: 'all_types_wave',
                        enemyTypes: ['basic', 'fast', 'heavy', 'dive', 'circle'],
                        counts: [4, 4, 2, 3, 3],
                        spawnDelay: 35
                    }
                ],
                boss: 'defense_boss',
                backgroundSpeed: 1.8,
                powerupFrequency: 0.08
            },
            
            5: {
                name: '最终决战',
                description: '与敌军总司令的决战',
                waves: [
                    {
                        type: 'endless_wave',
                        enemyTypes: ['basic', 'fast', 'heavy', 'dive', 'circle'],
                        counts: [10, 8, 4, 6, 6],
                        spawnDelay: 25,
                        duration: 3000 // 50秒
                    }
                ],
                boss: 'final_boss',
                backgroundSpeed: 2.0,
                powerupFrequency: 0.06
            }
        };
    }
    
    loadLevel(level) {
        this.currentLevel = level;
        this.levelProgress = 0;
        this.enemiesSpawned = 0;
        this.enemiesToSpawn = 0;
        this.spawnTimer = 0;
        this.waveNumber = 0;
        this.currentWave = null;
        this.levelComplete = false;
        
        const config = this.levelConfigs[level];
        if (!config) return;
        
        // 计算总敌机数量
        config.waves.forEach(wave => {
            if (wave.count) {
                this.enemiesToSpawn += wave.count;
            } else if (wave.counts) {
                this.enemiesToSpawn += wave.counts.reduce((sum, count) => sum + count, 0);
            }
        });
        
        console.log(`加载关卡 ${level}: ${config.name}`);
        console.log(`总敌机数量: ${this.enemiesToSpawn}`);
    }
    
    spawnEnemies(game) {
        if (this.levelComplete) return;
        
        const config = this.levelConfigs[this.currentLevel];
        if (!config) return;
        
        // 检查是否需要开始新一波
        if (!this.currentWave && this.waveNumber < config.waves.length) {
            this.currentWave = config.waves[this.waveNumber];
            this.waveNumber++;
            this.spawnTimer = 0;
        }
        
        if (!this.currentWave) return;
        
        this.spawnTimer++;
        
        // 根据波次类型生成敌机
        if (this.spawnTimer >= this.currentWave.spawnDelay) {
            this.spawnWaveEnemies(game);
            this.spawnTimer = 0;
        }
    }
    
    spawnWaveEnemies(game) {
        const wave = this.currentWave;
        
        if (wave.enemyType && wave.count) {
            // 单一类型波次
            this.spawnSingleTypeWave(game, wave);
        } else if (wave.enemyTypes && wave.counts) {
            // 混合类型波次
            this.spawnMixedTypeWave(game, wave);
        }
        
        // 检查波次是否完成
        if (this.isWaveComplete(wave)) {
            this.currentWave = null;
        }
    }
    
    spawnSingleTypeWave(game, wave) {
        const enemiesPerSpawn = Math.min(3, wave.count - this.enemiesSpawned);
        
        for (let i = 0; i < enemiesPerSpawn; i++) {
            const x = this.getSpawnPosition(wave.pattern, i);
            const enemy = new Enemy(x, -50, wave.enemyType);
            game.enemies.push(enemy);
            this.enemiesSpawned++;
        }
    }
    
    spawnMixedTypeWave(game, wave) {
        let totalSpawned = 0;
        
        for (let typeIndex = 0; typeIndex < wave.enemyTypes.length; typeIndex++) {
            const enemyType = wave.enemyTypes[typeIndex];
            const typeCount = wave.counts[typeIndex];
            const spawnedOfType = Math.min(1, typeCount - this.getSpawnedCountOfType(game, enemyType));
            
            for (let i = 0; i < spawnedOfType; i++) {
                const x = this.getSpawnPosition('random', totalSpawned);
                const enemy = new Enemy(x, -50, enemyType);
                game.enemies.push(enemy);
                this.enemiesSpawned++;
                totalSpawned++;
            }
        }
    }
    
    getSpawnPosition(pattern, index) {
        switch (pattern) {
            case 'line':
                return 100 + (index % 5) * 150;
                
            case 'sine':
                return 400 + Math.sin(index * 0.5) * 200;
                
            case 'random':
                return Math.random() * 600 + 100;
                
            case 'sides':
                return index % 2 === 0 ? 50 : 750;
                
            default:
                return Math.random() * 600 + 100;
        }
    }
    
    getSpawnedCountOfType(game, enemyType) {
        return game.enemies.filter(enemy => enemy.type === enemyType).length;
    }
    
    isWaveComplete(wave) {
        if (wave.count) {
            return this.enemiesSpawned >= wave.count;
        } else if (wave.counts) {
            const totalCount = wave.counts.reduce((sum, count) => sum + count, 0);
            return this.enemiesSpawned >= totalCount;
        }
        return false;
    }
    
    isLevelComplete(game) {
        if (this.levelComplete) return true;
        
        const config = this.levelConfigs[this.currentLevel];
        if (!config) return true;
        
        // 检查是否所有波次都完成且没有剩余敌机
        const allWavesComplete = this.waveNumber >= config.waves.length;
        const noEnemiesLeft = game.enemies.length === 0;
        const bossDefeated = !config.boss || !game.boss;
        
        if (allWavesComplete && noEnemiesLeft && bossDefeated) {
            this.levelComplete = true;
            return true;
        }
        
        return false;
    }
    
    shouldSpawnBoss(game) {
        const config = this.levelConfigs[this.currentLevel];
        if (!config || !config.boss) return false;
        
        // 检查是否应该生成Boss
        const allWavesComplete = this.waveNumber >= config.waves.length;
        const noEnemiesLeft = game.enemies.length === 0;
        const noBossExists = !game.boss;
        
        return allWavesComplete && noEnemiesLeft && noBossExists;
    }
    
    spawnBoss(game) {
        const config = this.levelConfigs[this.currentLevel];
        if (!config || !config.boss) return;
        
        const bossType = config.boss;
        const x = 400;
        const y = -100;
        
        game.boss = new Boss(x, y, bossType);
        console.log(`生成Boss: ${bossType}`);
    }
    
    getLevelInfo() {
        const config = this.levelConfigs[this.currentLevel];
        if (!config) return null;
        
        return {
            level: this.currentLevel,
            name: config.name,
            description: config.description,
            progress: this.getProgress(),
            wavesTotal: config.waves.length,
            wavesCompleted: this.waveNumber,
            enemiesTotal: this.enemiesToSpawn,
            enemiesSpawned: this.enemiesSpawned
        };
    }
    
    getProgress() {
        if (this.enemiesToSpawn === 0) return 0;
        return Math.min(100, (this.enemiesSpawned / this.enemiesToSpawn) * 100);
    }
    
    getBackgroundSpeed() {
        const config = this.levelConfigs[this.currentLevel];
        return config ? config.backgroundSpeed : 1;
    }
    
    getPowerupFrequency() {
        const config = this.levelConfigs[this.currentLevel];
        return config ? config.powerupFrequency : 0.1;
    }
    
    nextLevel() {
        if (this.currentLevel < this.maxLevel) {
            this.currentLevel++;
            this.loadLevel(this.currentLevel);
            return true;
        }
        return false;
    }
    
    reset() {
        this.currentLevel = 1;
        this.loadLevel(1);
    }
}

// 创建全局关卡管理器实例
window.LevelManager = new LevelManager();