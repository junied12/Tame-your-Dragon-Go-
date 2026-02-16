// ============================================
// DRAGON.JS - Dragon Entity (UPGRADED VISUALS)
// ============================================

class Dragon {
    constructor(scene, position, isWild = true) {
        this.scene = scene;
        this.position = position.clone();
        this.isWild = isWild;
        this.isAlive = true;
        
        // Stats
        this.health = 100;
        this.maxHealth = 100;
        this.damage = 10;
        this.speed = 0.1;
        this.attackRange = 3;
        this.attackCooldown = 0;
        this.attackCooldownMax = 60;
        
        // AI state
        this.state = isWild ? 'idle' : 'follow';
        this.target = null;
        this.stateTimer = 0;
        
        // Movement
        this.velocity = new THREE.Vector3();
        this.wanderDirection = new THREE.Vector3();
        this.wanderTimer = 0;
        
        // Animation
        this.animTime = 0;
        this.breathePhase = Math.random() * Math.PI * 2;
        
        // Create enhanced mesh
        this.createEnhancedMesh();
        
        console.log(`🐉 Dragon created: ${isWild ? 'WILD' : 'TAMED'}`);
    }

    // ============================================
    // CREATE ENHANCED DRAGON MESH
    // ============================================
    createEnhancedMesh() {
        this.mesh = new THREE.Group();
        
        const dragonColor = this.isWild ? 0xcc0000 : 0x0044cc;
        const accentColor = this.isWild ? 0xff4400 : 0x0088ff;
        
        // Enhanced body with more detail
        const bodyGeometry = new THREE.SphereGeometry(1, 16, 12);
        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: dragonColor,
            roughness: 0.6,
            metalness: 0.3,
            emissive: dragonColor,
            emissiveIntensity: 0.1
        });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.scale.set(1, 0.9, 1.3);
        body.castShadow = true;
        body.receiveShadow = true;
        this.mesh.add(body);
        this.bodyMesh = body;
        
        // Enhanced head
        const headGeometry = new THREE.SphereGeometry(0.7, 12, 10);
        const headMaterial = new THREE.MeshStandardMaterial({
            color: dragonColor,
            roughness: 0.6,
            metalness: 0.3,
            emissive: dragonColor,
            emissiveIntensity: 0.1
        });
        const head = new THREE.Mesh(headGeometry, headMaterial);
        head.position.set(0, 0.2, 1.5);
        head.scale.set(1, 0.9, 1.1);
        head.castShadow = true;
        head.receiveShadow = true;
        this.mesh.add(head);
        this.headMesh = head;
        
        // Snout
        const snoutGeometry = new THREE.ConeGeometry(0.3, 0.6, 8);
        const snoutMaterial = new THREE.MeshStandardMaterial({
            color: dragonColor,
            roughness: 0.7,
            metalness: 0.2
        });
        const snout = new THREE.Mesh(snoutGeometry, snoutMaterial);
        snout.position.set(0, 0, 2.2);
        snout.rotation.x = Math.PI / 2;
        snout.castShadow = true;
        this.mesh.add(snout);
        
        // Glowing eyes
        const eyeGeometry = new THREE.SphereGeometry(0.15, 8, 8);
        const eyeMaterial = new THREE.MeshStandardMaterial({
            color: 0xffff00,
            emissive: 0xffff00,
            emissiveIntensity: 2.0,
            roughness: 0.3,
            metalness: 0.8
        });
        
        const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
        leftEye.position.set(-0.3, 0.3, 1.8);
        this.mesh.add(leftEye);
        
        const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
        rightEye.position.set(0.3, 0.3, 1.8);
        this.mesh.add(rightEye);
        
        // Eye glow lights
        const eyeLight1 = new THREE.PointLight(0xffff00, 0.5, 3);
        eyeLight1.position.copy(leftEye.position);
        this.mesh.add(eyeLight1);
        
        const eyeLight2 = new THREE.PointLight(0xffff00, 0.5, 3);
        eyeLight2.position.copy(rightEye.position);
        this.mesh.add(eyeLight2);
        
        // Enhanced wings with detail
        this.createEnhancedWings(accentColor);
        
        // Tail
        this.createTail(dragonColor);
        
        // Spine ridges
        this.createSpineRidges(accentColor);
        
        // Enhanced health bar
        this.createEnhancedHealthBar();
        
        // Set position
        this.mesh.position.copy(this.position);
        
        this.scene.add(this.mesh);
    }

    // ============================================
    // CREATE ENHANCED WINGS
    // ============================================
    createEnhancedWings(accentColor) {
        const wingMaterial = new THREE.MeshStandardMaterial({
            color: accentColor,
            roughness: 0.7,
            metalness: 0.2,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.9
        });
        
        // Wing shape (more organic)
        const wingShape = new THREE.Shape();
        wingShape.moveTo(0, 0);
        wingShape.quadraticCurveTo(1.5, 0.5, 3, 0.3);
        wingShape.quadraticCurveTo(3.5, 0, 3, -0.5);
        wingShape.quadraticCurveTo(1.5, -0.3, 0, 0);
        
        const wingGeometry = new THREE.ShapeGeometry(wingShape);
        
        // Left wing
        this.leftWing = new THREE.Mesh(wingGeometry, wingMaterial);
        this.leftWing.position.set(-0.8, 0.5, 0);
        this.leftWing.rotation.y = Math.PI / 6;
        this.leftWing.castShadow = true;
        this.mesh.add(this.leftWing);
        
        // Right wing
        this.rightWing = new THREE.Mesh(wingGeometry, wingMaterial);
        this.rightWing.position.set(0.8, 0.5, 0);
        this.rightWing.rotation.y = -Math.PI / 6;
        this.rightWing.scale.x = -1;
        this.rightWing.castShadow = true;
        this.mesh.add(this.rightWing);
    }

    // ============================================
    // CREATE TAIL
    // ============================================
    createTail(color) {
        const tailSegments = 5;
        this.tailSegmentMeshes = [];
        
        for (let i = 0; i < tailSegments; i++) {
            const size = 0.4 - (i * 0.06);
            const tailGeometry = new THREE.SphereGeometry(size, 8, 8);
            const tailMaterial = new THREE.MeshStandardMaterial({
                color: color,
                roughness: 0.7,
                metalness: 0.2
            });
            
            const segment = new THREE.Mesh(tailGeometry, tailMaterial);
            segment.position.set(0, -0.2, -0.8 - (i * 0.5));
            segment.scale.set(1, 0.8, 1.2);
            segment.castShadow = true;
            
            this.mesh.add(segment);
            this.tailSegmentMeshes.push(segment);
        }
    }

    // ============================================
    // CREATE SPINE RIDGES
    // ============================================
    createSpineRidges(color) {
        const ridgeCount = 6;
        const ridgeGeometry = new THREE.ConeGeometry(0.15, 0.4, 4);
        const ridgeMaterial = new THREE.MeshStandardMaterial({
            color: color,
            roughness: 0.6,
            metalness: 0.4
        });
        
        for (let i = 0; i < ridgeCount; i++) {
            const ridge = new THREE.Mesh(ridgeGeometry, ridgeMaterial);
            ridge.position.set(0, 0.9, 1 - (i * 0.4));
            ridge.rotation.x = Math.PI;
            ridge.castShadow = true;
            this.mesh.add(ridge);
        }
    }

    // ============================================
    // CREATE ENHANCED HEALTH BAR
    // ============================================
    createEnhancedHealthBar() {
        const barWidth = 2.5;
        const barHeight = 0.25;
        const barDepth = 0.1;
        
        // Background (3D bar)
        const bgGeometry = new THREE.BoxGeometry(barWidth, barHeight, barDepth);
        const bgMaterial = new THREE.MeshStandardMaterial({ 
            color: 0x330000,
            roughness: 0.8,
            metalness: 0.3
        });
        this.healthBarBg = new THREE.Mesh(bgGeometry, bgMaterial);
        this.healthBarBg.position.set(0, 3, 0);
        this.mesh.add(this.healthBarBg);
        
        // Foreground (health)
        const fgGeometry = new THREE.BoxGeometry(barWidth - 0.1, barHeight - 0.05, barDepth + 0.05);
        const fgMaterial = new THREE.MeshStandardMaterial({ 
            color: 0x00ff00,
            emissive: 0x00ff00,
            emissiveIntensity: 0.3,
            roughness: 0.5,
            metalness: 0.5
        });
        this.healthBarFg = new THREE.Mesh(fgGeometry, fgMaterial);
        this.healthBarFg.position.set(0, 3, 0.08);
        this.mesh.add(this.healthBarFg);
        
        // Border glow
        const borderGeometry = new THREE.BoxGeometry(barWidth + 0.1, barHeight + 0.1, barDepth);
        const borderMaterial = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.3,
            side: THREE.BackSide
        });
        const border = new THREE.Mesh(borderGeometry, borderMaterial);
        border.position.set(0, 3, 0);
        this.mesh.add(border);
    }

    // ============================================
    // UPDATE (Called every frame)
    // ============================================
    update(player, wildDragons) {
        if (!this.isAlive) return;
        
        this.animTime += 0.05;
        
        // Update AI
        if (this.isWild) {
            this.updateWildAI(player);
        } else {
            this.updateTamedAI(player, wildDragons);
        }
        
        // Update position
        this.position.add(this.velocity);
        this.mesh.position.copy(this.position);
        
        // Enhanced animations
        this.animateWings();
        this.animateBreathing();
        this.animateTail();
        
        // Update health bar
        this.updateHealthBar();
        
        // Cooldown
        if (this.attackCooldown > 0) {
            this.attackCooldown--;
        }
    }

    // ============================================
    // WILD DRAGON AI (unchanged)
    // ============================================
    updateWildAI(player) {
        const distanceToPlayer = this.position.distanceTo(player.getPosition());
        
        if (distanceToPlayer < 15) {
            this.state = 'chase';
            this.target = player;
            this.chaseTarget(player.getPosition());
            
            if (distanceToPlayer < this.attackRange) {
                this.state = 'attack';
                this.attackTarget(player);
            }
        } else {
            this.state = 'wander';
            this.wander();
        }
    }

    // ============================================
    // TAMED DRAGON AI (unchanged)
    // ============================================
    updateTamedAI(player, wildDragons) {
        let nearestDragon = null;
        let nearestDistance = Infinity;
        
        wildDragons.forEach(dragon => {
            if (!dragon.isAlive) return;
            const dist = this.position.distanceTo(dragon.position);
            if (dist < nearestDistance && dist < 20) {
                nearestDistance = dist;
                nearestDragon = dragon;
            }
        });
        
        if (nearestDragon) {
            this.state = 'combat';
            this.target = nearestDragon;
            this.chaseTarget(nearestDragon.position);
            
            if (nearestDistance < this.attackRange) {
                this.attackTarget(nearestDragon);
            }
        } else {
            this.state = 'follow';
            const distanceToPlayer = this.position.distanceTo(player.getPosition());
            
            if (distanceToPlayer > 5) {
                this.chaseTarget(player.getPosition());
            } else {
                this.velocity.multiplyScalar(0.9);
            }
        }
    }

    // ============================================
    // CHASE TARGET (unchanged)
    // ============================================
    chaseTarget(targetPos) {
        const direction = new THREE.Vector3()
            .subVectors(targetPos, this.position)
            .normalize();
        
        this.velocity.x = direction.x * this.speed;
        this.velocity.z = direction.z * this.speed;
        
        this.mesh.lookAt(targetPos);
    }

    // ============================================
    // WANDER BEHAVIOR (unchanged)
    // ============================================
    wander() {
        this.wanderTimer--;
        
        if (this.wanderTimer <= 0) {
            this.wanderDirection.set(
                (Math.random() - 0.5) * 2,
                0,
                (Math.random() - 0.5) * 2
            ).normalize();
            
            this.wanderTimer = Math.random() * 120 + 60;
        }
        
        this.velocity.x = this.wanderDirection.x * this.speed * 0.5;
        this.velocity.z = this.wanderDirection.z * this.speed * 0.5;
    }

    // ============================================
    // ATTACK TARGET (Enhanced feedback)
    // ============================================
    attackTarget(target) {
        if (this.attackCooldown > 0) return;
        
        target.takeDamage(this.damage);
        this.attackCooldown = this.attackCooldownMax;
        
        // Enhanced attack animation
        this.mesh.scale.set(1.2, 1.2, 1.2);
        this.bodyMesh.material.emissiveIntensity = 0.5;
        
        setTimeout(() => {
            this.mesh.scale.set(1, 1, 1);
            this.bodyMesh.material.emissiveIntensity = 0.1;
        }, 150);
        
        console.log(`🔥 Dragon attacked! Damage: ${this.damage}`);
    }

    // ============================================
    // TAKE DAMAGE (Enhanced)
    // ============================================
    takeDamage(amount) {
        if (!this.isAlive) return;
        
        this.health -= amount;
        
        // Enhanced damage flash
        this.bodyMesh.material.emissive.setHex(0xffffff);
        this.bodyMesh.material.emissiveIntensity = 1.0;
        this.headMesh.material.emissive.setHex(0xffffff);
        this.headMesh.material.emissiveIntensity = 1.0;
        
        setTimeout(() => {
            const color = this.isWild ? 0xcc0000 : 0x0044cc;
            this.bodyMesh.material.emissive.setHex(color);
            this.bodyMesh.material.emissiveIntensity = 0.1;
            this.headMesh.material.emissive.setHex(color);
            this.headMesh.material.emissiveIntensity = 0.1;
        }, 100);
        
        if (this.health <= 0) {
            this.health = 0;
            this.die();
        }
    }

    // ============================================
    // DIE (Enhanced)
    // ============================================
    die() {
        this.isAlive = false;
        
        const fallInterval = setInterval(() => {
            this.mesh.position.y -= 0.1;
            this.mesh.rotation.x += 0.1;
            
            this.mesh.children.forEach(child => {
                if (child.material) {
                    child.material.transparent = true;
                    if (child.material.opacity > 0) {
                        child.material.opacity -= 0.03;
                    }
                }
            });
            
            if (this.mesh.position.y < -2) {
                clearInterval(fallInterval);
                this.remove();
            }
        }, 50);
        
        console.log('💀 Dragon died!');
    }

    // ============================================
    // ANIMATE WINGS (Enhanced)
    // ============================================
    animateWings() {
        const flapSpeed = this.state === 'chase' || this.state === 'combat' ? 8 : 5;
        const flapAmount = this.state === 'chase' || this.state === 'combat' ? 0.5 : 0.3;
        
        const flap = Math.sin(this.animTime * flapSpeed) * flapAmount;
        this.leftWing.rotation.z = flap;
        this.rightWing.rotation.z = -flap;
    }

    // ============================================
    // ANIMATE BREATHING (New)
    // ============================================
    animateBreathing() {
        const breathe = Math.sin(this.animTime * 2 + this.breathePhase) * 0.05;
        this.bodyMesh.scale.y = 0.9 + breathe;
        this.headMesh.position.y = 0.2 + breathe * 2;
    }

    // ============================================
    // ANIMATE TAIL (New)
    // ============================================
    animateTail() {
        this.tailSegmentMeshes.forEach((segment, index) => {
            const wave = Math.sin(this.animTime * 3 + index * 0.5) * 0.15;
            segment.position.x = wave;
        });
    }

    // ============================================
    // UPDATE HEALTH BAR (Enhanced)
    // ============================================
    updateHealthBar() {
        const healthPercent = this.health / this.maxHealth;
        this.healthBarFg.scale.x = healthPercent;
        this.healthBarFg.position.x = -(1 - healthPercent) * 1.2;
        
        // Smooth color transition
        if (healthPercent > 0.5) {
            this.healthBarFg.material.color.setHex(0x00ff00);
            this.healthBarFg.material.emissive.setHex(0x00ff00);
        } else if (healthPercent > 0.25) {
            this.healthBarFg.material.color.setHex(0xffff00);
            this.healthBarFg.material.emissive.setHex(0xffff00);
        } else {
            this.healthBarFg.material.color.setHex(0xff0000);
            this.healthBarFg.material.emissive.setHex(0xff0000);
        }
        
        // Always face camera
        if (this.healthBarBg && this.healthBarFg && this.scene.camera) {
            const cameraPos = this.scene.camera.position;
            this.healthBarBg.lookAt(cameraPos);
            this.healthBarFg.lookAt(cameraPos);
        }
    }

    // ============================================
    // REMOVE FROM SCENE
    // ============================================
    remove() {
        this.scene.remove(this.mesh);
        this.isAlive = false;
    }

    // ============================================
    // GETTERS
    // ============================================
    getPosition() {
        return this.position.clone();
    }
}
