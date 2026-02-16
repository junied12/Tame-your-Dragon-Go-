// ============================================
// PLAYER.JS - Player Character Controller (UPGRADED)
// ============================================

class Player {
    constructor(scene, camera) {
        this.scene = scene;
        this.camera = camera;
        
        // Player properties
        this.health = 100;
        this.maxHealth = 100;
        this.speed = 0.2;
        this.jumpPower = 0.5;
        this.gravity = -0.03;
        
        // Position and movement
        this.position = new THREE.Vector3(0, 2, 0);
        this.velocity = new THREE.Vector3();
        this.isGrounded = false;
        
        // Camera control
        this.cameraRotation = {
            pitch: 0,
            yaw: 0
        };
        this.mouseSensitivity = 0.002;
        
        // Dragon ball system
        this.storedDragon = null;
        this.spawnedDragon = null;
        this.totalTamed = 0;
        
        // Interaction
        this.nearbyDragon = null;
        this.interactionRange = 5;
        
        // Input state
        this.keys = {};
        
        // Animation
        this.animTime = 0;
        
        // Create enhanced player mesh
        this.createEnhancedMesh();
        
        // Setup controls
        this.setupControls();
        
        console.log('👤 Player initialized!');
    }

    // ============================================
    // CREATE ENHANCED PLAYER MESH (Low-poly Knight)
    // ============================================
    createEnhancedMesh() {
        this.mesh = new THREE.Group();
        
        // Body (torso)
        const bodyGeometry = new THREE.BoxGeometry(0.8, 1.2, 0.6);
        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: 0x4a90e2,
            roughness: 0.7,
            metalness: 0.4
        });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.position.y = 0.6;
        body.castShadow = true;
        body.receiveShadow = true;
        this.mesh.add(body);
        this.bodyMesh = body;
        
        // Head
        const headGeometry = new THREE.BoxGeometry(0.6, 0.6, 0.6);
        const headMaterial = new THREE.MeshStandardMaterial({
            color: 0xffdbac,
            roughness: 0.8,
            metalness: 0.1
        });
        const head = new THREE.Mesh(headGeometry, headMaterial);
        head.position.y = 1.5;
        head.castShadow = true;
        this.mesh.add(head);
        
        // Helmet
        const helmetGeometry = new THREE.BoxGeometry(0.7, 0.5, 0.7);
        const helmetMaterial = new THREE.MeshStandardMaterial({
            color: 0x888888,
            roughness: 0.4,
            metalness: 0.8
        });
        const helmet = new THREE.Mesh(helmetGeometry, helmetMaterial);
        helmet.position.y = 1.65;
        helmet.castShadow = true;
        this.mesh.add(helmet);
        
        // Visor
        const visorGeometry = new THREE.BoxGeometry(0.5, 0.15, 0.02);
        const visorMaterial = new THREE.MeshStandardMaterial({
            color: 0x000000,
            roughness: 0.2,
            metalness: 0.9
        });
        const visor = new THREE.Mesh(visorGeometry, visorMaterial);
        visor.position.set(0, 1.55, 0.35);
        visor.castShadow = true;
        this.mesh.add(visor);
        
        // Cape
        const capeGeometry = new THREE.BoxGeometry(0.9, 0.8, 0.1);
        const capeMaterial = new THREE.MeshStandardMaterial({
            color: 0x8b0000,
            roughness: 0.9,
            metalness: 0.0,
            side: THREE.DoubleSide
        });
        this.cape = new THREE.Mesh(capeGeometry, capeMaterial);
        this.cape.position.set(0, 0.8, -0.35);
        this.cape.rotation.x = 0.3;
        this.cape.castShadow = true;
        this.mesh.add(this.cape);
        
        // Arms
        this.createArm(-0.5, true);  // Left
        this.createArm(0.5, false);   // Right
        
        // Legs
        this.createLeg(-0.25, true);  // Left
        this.createLeg(0.25, false);  // Right
        
        // Set initial position
        this.mesh.position.copy(this.position);
        
        this.scene.add(this.mesh);
    }

    // ============================================
    // CREATE ARM
    // ============================================
    createArm(xOffset, isLeft) {
        const armGroup = new THREE.Group();
        
        // Upper arm
        const upperArmGeometry = new THREE.BoxGeometry(0.25, 0.6, 0.25);
        const armMaterial = new THREE.MeshStandardMaterial({
            color: 0x4a90e2,
            roughness: 0.7,
            metalness: 0.4
        });
        const upperArm = new THREE.Mesh(upperArmGeometry, armMaterial);
        upperArm.position.y = -0.3;
        upperArm.castShadow = true;
        armGroup.add(upperArm);
        
        // Lower arm
        const lowerArmGeometry = new THREE.BoxGeometry(0.22, 0.5, 0.22);
        const lowerArm = new THREE.Mesh(lowerArmGeometry, armMaterial);
        lowerArm.position.y = -0.85;
        lowerArm.castShadow = true;
        armGroup.add(lowerArm);
        
        // Hand
        const handGeometry = new THREE.BoxGeometry(0.2, 0.2, 0.2);
        const handMaterial = new THREE.MeshStandardMaterial({
            color: 0xffdbac,
            roughness: 0.8,
            metalness: 0.1
        });
        const hand = new THREE.Mesh(handGeometry, handMaterial);
        hand.position.y = -1.15;
        hand.castShadow = true;
        armGroup.add(hand);
        
        armGroup.position.set(xOffset, 0.9, 0);
        this.mesh.add(armGroup);
        
        if (isLeft) {
            this.leftArm = armGroup;
        } else {
            this.rightArm = armGroup;
        }
    }

    // ============================================
    // CREATE LEG
    // ============================================
    createLeg(xOffset, isLeft) {
        const legGroup = new THREE.Group();
        
        // Upper leg
        const upperLegGeometry = new THREE.BoxGeometry(0.3, 0.6, 0.3);
        const legMaterial = new THREE.MeshStandardMaterial({
            color: 0x2c5f8d,
            roughness: 0.8,
            metalness: 0.3
        });
        const upperLeg = new THREE.Mesh(upperLegGeometry, legMaterial);
        upperLeg.position.y = -0.3;
        upperLeg.castShadow = true;
        legGroup.add(upperLeg);
        
        // Lower leg
        const lowerLegGeometry = new THREE.BoxGeometry(0.28, 0.6, 0.28);
        const lowerLeg = new THREE.Mesh(lowerLegGeometry, legMaterial);
        lowerLeg.position.y = -0.9;
        lowerLeg.castShadow = true;
        legGroup.add(lowerLeg);
        
        // Boot
        const bootGeometry = new THREE.BoxGeometry(0.32, 0.25, 0.4);
        const bootMaterial = new THREE.MeshStandardMaterial({
            color: 0x3a3a3a,
            roughness: 0.9,
            metalness: 0.2
        });
        const boot = new THREE.Mesh(bootGeometry, bootMaterial);
        boot.position.set(0, -1.25, 0.05);
        boot.castShadow = true;
        legGroup.add(boot);
        
        legGroup.position.set(xOffset, 0, 0);
        this.mesh.add(legGroup);
        
        if (isLeft) {
            this.leftLeg = legGroup;
        } else {
            this.rightLeg = legGroup;
        }
    }

    // ============================================
    // SETUP CONTROLS (unchanged)
    // ============================================
    setupControls() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            
            if (e.code === 'KeyE' && this.nearbyDragon) {
                this.tameDragon(this.nearbyDragon);
            }
            
            if (e.code === 'KeyQ') {
                this.throwDragonBall();
            }
        });
        
        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
        
        document.addEventListener('mousemove', (e) => {
            if (document.pointerLockElement === document.body) {
                this.cameraRotation.yaw -= e.movementX * this.mouseSensitivity;
                this.cameraRotation.pitch -= e.movementY * this.mouseSensitivity;
                
                this.cameraRotation.pitch = Math.max(
                    -Math.PI / 2,
                    Math.min(Math.PI / 2, this.cameraRotation.pitch)
                );
            }
        });
        
        document.body.addEventListener('click', () => {
            document.body.requestPointerLock();
        });
    }

    // ============================================
    // UPDATE
    // ============================================
    update() {
        this.animTime += 0.1;
        
        this.handleMovement();
        this.updateCamera();
        this.checkNearbyDragons();
        this.animatePlayer();
    }

    // ============================================
    // HANDLE MOVEMENT (unchanged)
    // ============================================
    handleMovement() {
        const forward = new THREE.Vector3();
        this.camera.getWorldDirection(forward);
        forward.y = 0;
        forward.normalize();
        
        const right = new THREE.Vector3();
        right.crossVectors(forward, new THREE.Vector3(0, 1, 0));
        right.normalize();
        
        const moveVector = new THREE.Vector3();
        
        if (this.keys['KeyW']) moveVector.add(forward);
        if (this.keys['KeyS']) moveVector.sub(forward);
        if (this.keys['KeyD']) moveVector.add(right);
        if (this.keys['KeyA']) moveVector.sub(right);
        
        if (moveVector.length() > 0) {
            moveVector.normalize();
            this.velocity.x = moveVector.x * this.speed;
            this.velocity.z = moveVector.z * this.speed;
        } else {
            this.velocity.x *= 0.9;
            this.velocity.z *= 0.9;
        }
        
        if (this.keys['Space'] && this.isGrounded) {
            this.velocity.y = this.jumpPower;
            this.isGrounded = false;
        }
        
        this.velocity.y += this.gravity;
        
        this.position.add(this.velocity);
        
        if (this.position.y <= 2) {
            this.position.y = 2;
            this.velocity.y = 0;
            this.isGrounded = true;
        }
        
        this.mesh.position.copy(this.position);
    }

    // ============================================
    // UPDATE CAMERA (unchanged)
    // ============================================
    updateCamera() {
        const cameraDistance = 8;
        const cameraHeight = 4;
        
        const offset = new THREE.Vector3(
            0,
            cameraHeight,
            cameraDistance
        );
        
        offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), this.cameraRotation.yaw);
        
        const cameraTarget = this.position.clone().add(offset);
        this.camera.position.lerp(cameraTarget, 0.1);
        
        const lookTarget = this.position.clone();
        lookTarget.y += 2;
        
        const pitchOffset = new THREE.Vector3(0, Math.tan(this.cameraRotation.pitch) * cameraDistance, 0);
        lookTarget.add(pitchOffset);
        
        this.camera.lookAt(lookTarget);
    }

    // ============================================
    // ANIMATE PLAYER (New)
    // ============================================
    animatePlayer() {
        const isMoving = Math.abs(this.velocity.x) > 0.01 || Math.abs(this.velocity.z) > 0.01;
        
        if (isMoving && this.isGrounded) {
            // Walking animation
            const walkSpeed = 8;
            const walkAmount = 0.3;
            
            this.leftArm.rotation.x = Math.sin(this.animTime * walkSpeed) * walkAmount;
            this.rightArm.rotation.x = -Math.sin(this.animTime * walkSpeed) * walkAmount;
            
            this.leftLeg.rotation.x = -Math.sin(this.animTime * walkSpeed) * walkAmount;
            this.rightLeg.rotation.x = Math.sin(this.animTime * walkSpeed) * walkAmount;
            
            // Cape sway
            this.cape.rotation.x = 0.3 + Math.sin(this.animTime * walkSpeed * 0.5) * 0.1;
        } else {
            // Idle animation
            const idleSpeed = 2;
            const idleAmount = 0.05;
            
            this.leftArm.rotation.x = Math.sin(this.animTime * idleSpeed) * idleAmount;
            this.rightArm.rotation.x = -Math.sin(this.animTime * idleSpeed) * idleAmount;
            
            this.leftLeg.rotation.x = 0;
            this.rightLeg.rotation.x = 0;
            
            // Subtle cape movement
            this.cape.rotation.x = 0.3 + Math.sin(this.animTime * idleSpeed) * 0.03;
        }
        
        // Body bob
        this.bodyMesh.position.y = 0.6 + Math.sin(this.animTime * 4) * 0.02;
    }

    // ============================================
    // CHECK NEARBY DRAGONS (unchanged)
    // ============================================
    checkNearbyDragons() {
        const prompt = document.getElementById('interactionPrompt');
        
        if (this.nearbyDragon && this.nearbyDragon.isWild) {
            prompt.style.display = 'block';
        } else {
            prompt.style.display = 'none';
        }
    }

    // ============================================
    // TAME DRAGON (unchanged)
    // ============================================
    tameDragon(dragon) {
        if (!dragon || !dragon.isWild) return;
        
        this.storedDragon = {
            health: dragon.health,
            maxHealth: dragon.maxHealth,
            damage: dragon.damage,
            id: Date.now()
        };
        
        this.totalTamed++;
        
        dragon.remove();
        
        this.showMessage('Dragon Tamed! 🐉');
        
        console.log('🐉 Dragon tamed and stored!');
    }

    // ============================================
    // THROW DRAGON BALL (unchanged)
    // ============================================
    throwDragonBall() {
        if (!this.storedDragon) {
            this.showMessage('No dragon stored! ❌');
            return;
        }
        
        if (this.spawnedDragon) {
            this.showMessage('Dragon already active! ⚠️');
            return;
        }
        
        const forward = new THREE.Vector3();
        this.camera.getWorldDirection(forward);
        forward.y = 0;
        forward.normalize();
        
        const spawnPos = this.position.clone().add(forward.multiplyScalar(3));
        spawnPos.y = 2;
        
        const dragonBall = new DragonBall(this.scene, this.position.clone(), spawnPos);
        
        setTimeout(() => {
            this.spawnDragonFromBall(spawnPos);
        }, 500);
        
        console.log('🔮 Dragon ball thrown!');
    }

    // ============================================
    // SPAWN DRAGON FROM BALL (unchanged)
    // ============================================
    spawnDragonFromBall(position) {
        const dragon = new Dragon(this.scene, position, false);
        dragon.health = this.storedDragon.health;
        dragon.maxHealth = this.storedDragon.maxHealth;
        dragon.damage = this.storedDragon.damage;
        
        this.spawnedDragon = dragon;
        this.storedDragon = null;
        
        this.showMessage('Dragon summoned! ⚔️');
    }

    // ============================================
    // TAKE DAMAGE (Enhanced with screen shake)
    // ============================================
    takeDamage(amount) {
        this.health -= amount;
        if (this.health < 0) this.health = 0;
        
        // Enhanced damage effect
        this.bodyMesh.material.emissive = new THREE.Color(0xff0000);
        this.bodyMesh.material.emissiveIntensity = 0.8;
        
        // Camera shake
        this.screenShake(5, 0.2);
        
        setTimeout(() => {
            this.bodyMesh.material.emissive = new THREE.Color(0x000000);
            this.bodyMesh.material.emissiveIntensity = 0;
        }, 200);
        
        if (this.health <= 0) {
            console.log('💀 Player died!');
        }
    }

    // ============================================
    // SCREEN SHAKE (New)
    // ============================================
    screenShake(intensity, duration) {
        const originalPos = this.camera.position.clone();
        const shakeInterval = setInterval(() => {
            this.camera.position.x += (Math.random() - 0.5) * intensity * 0.1;
            this.camera.position.y += (Math.random() - 0.5) * intensity * 0.1;
        }, 16);
        
        setTimeout(() => {
            clearInterval(shakeInterval);
        }, duration * 1000);
    }

    // ============================================
    // SHOW MESSAGE (unchanged)
    // ============================================
    showMessage(text) {
        const messageBox = document.getElementById('messageBox');
        messageBox.textContent = text;
        messageBox.style.display = 'block';
        
        setTimeout(() => {
            messageBox.style.display = 'none';
        }, 2000);
    }

    // ============================================
    // UPDATE UI (unchanged)
    // ============================================
    updateUI() {
        document.getElementById('playerHealth').textContent = this.health;
        document.getElementById('storedDragon').textContent = this.storedDragon ? 'Yes ✔' : 'None';
        document.getElementById('tamedCount').textContent = this.totalTamed;
    }

    // ============================================
    // GETTERS (unchanged)
    // ============================================
    getPosition() {
        return this.position.clone();
    }
    
    hasSpawnedDragon() {
        return this.spawnedDragon !== null;
    }
    
    getSpawnedDragon() {
        return this.spawnedDragon;
    }
    
    clearSpawnedDragon() {
        this.spawnedDragon = null;
    }
}
