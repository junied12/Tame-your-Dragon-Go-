// ============================================
// GAMEMANAGER.JS - Main Game Controller
// ============================================

class GameManager {
    constructor(scene, camera, player) {
        this.scene = scene;
        this.camera = camera;
        this.player = player;
        
        // Dragon arrays
        this.wildDragons = [];
        this.maxWildDragons = 5;
        this.dragonSpawnTimer = 0;
        this.dragonSpawnInterval = 300; // frames
        
        // World bounds
        this.worldSize = 50;
        
        console.log('🎮 GameManager initialized!');
    }

    // ============================================
    // INITIALIZE GAME
    // ============================================
    init() {
        // Spawn initial wild dragons
        for (let i = 0; i < 3; i++) {
            this.spawnWildDragon();
        }
    }

    // ============================================
    // UPDATE (Called every frame)
    // ============================================
    update() {
        // Update all wild dragons
        this.updateWildDragons();
        
        // Update tamed dragon if active
        this.updateTamedDragon();
        
        // Spawn new wild dragons periodically
        this.dragonSpawnTimer++;
        if (this.dragonSpawnTimer > this.dragonSpawnInterval && this.wildDragons.length < this.maxWildDragons) {
            this.spawnWildDragon();
            this.dragonSpawnTimer = 0;
        }
        
        // Check taming range
        this.checkTamingRange();
        
        // Update UI
        this.updateUI();
        
        // Clean up dead dragons
        this.cleanupDeadDragons();
    }

    // ============================================
    // SPAWN WILD DRAGON
    // ============================================
    spawnWildDragon() {
        // Random position around player (but not too close)
        const angle = Math.random() * Math.PI * 2;
        const distance = 20 + Math.random() * 20;
        
        const position = new THREE.Vector3(
            Math.cos(angle) * distance,
            2,
            Math.sin(angle) * distance
        );
        
        const dragon = new Dragon(this.scene, position, true); // true = wild
        this.wildDragons.push(dragon);
        
        console.log(`🐉 Wild dragon spawned! Total: ${this.wildDragons.length}`);
    }

    // ============================================
    // UPDATE WILD DRAGONS
    // ============================================
    updateWildDragons() {
        this.wildDragons.forEach(dragon => {
            if (dragon.isAlive) {
                dragon.update(this.player, []);
            }
        });
    }

    // ============================================
    // UPDATE TAMED DRAGON
    // ============================================
    updateTamedDragon() {
        if (this.player.hasSpawnedDragon()) {
            const tamedDragon = this.player.getSpawnedDragon();
            
            if (tamedDragon && tamedDragon.isAlive) {
                // Update tamed dragon with wild dragons as targets
                tamedDragon.update(this.player, this.wildDragons);
            } else if (tamedDragon && !tamedDragon.isAlive) {
                // Tamed dragon died, clear reference
                this.player.clearSpawnedDragon();
            }
        }
    }

    // ============================================
    // CHECK TAMING RANGE
    // ============================================
    checkTamingRange() {
        let nearbyDragon = null;
        let nearestDistance = Infinity;
        
        this.wildDragons.forEach(dragon => {
            if (!dragon.isAlive || !dragon.isWild) return;
            
            const distance = this.player.getPosition().distanceTo(dragon.getPosition());
            
            if (distance < this.player.interactionRange && distance < nearestDistance) {
                nearestDistance = distance;
                nearbyDragon = dragon;
            }
        });
        
        // Set player's nearby dragon
        this.player.nearbyDragon = nearbyDragon;
    }

    // ============================================
    // CLEAN UP DEAD DRAGONS
    // ============================================
    cleanupDeadDragons() {
        // Remove dead wild dragons from array
        this.wildDragons = this.wildDragons.filter(dragon => dragon.isAlive);
    }

    // ============================================
    // UPDATE UI
    // ============================================
    updateUI() {
        document.getElementById('wildDragons').textContent = this.wildDragons.length;
    }

    // ============================================
    // GET WILD DRAGONS (For other systems)
    // ============================================
    getWildDragons() {
        return this.wildDragons;
    }
}
