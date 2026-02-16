// ============================================
// DRAGONBALL.JS - Dragon Ball Throw (UPGRADED VFX)
// ============================================

class DragonBall {
    constructor(scene, startPos, endPos) {
        this.scene = scene;
        this.startPos = startPos.clone();
        this.endPos = endPos.clone();
        
        this.progress = 0;
        this.speed = 0.05;
        
        this.trailParticles = [];
        
        this.createMesh();
        this.animate();
    }

    // ============================================
    // CREATE ENHANCED DRAGON BALL MESH
    // ============================================
    createMesh() {
        // Main sphere with pulsing glow
        const geometry = new THREE.SphereGeometry(0.35, 32, 32);
        const material = new THREE.MeshStandardMaterial({
            color: 0xffaa00,
            emissive: 0xff6600,
            emissiveIntensity: 1.5,
            roughness: 0.2,
            metalness: 0.8
        });
        
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.position.copy(this.startPos);
        
        // Inner glow sphere
        const glowGeometry = new THREE.SphereGeometry(0.42, 16, 16);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: 0xffaa00,
            transparent: true,
            opacity: 0.4
        });
        this.glowMesh = new THREE.Mesh(glowGeometry, glowMaterial);
        this.mesh.add(this.glowMesh);
        
        // Point light for dynamic lighting
        this.light = new THREE.PointLight(0xffaa00, 3, 15);
        this.mesh.add(this.light);
        
        // Outer ring effect
        const ringGeometry = new THREE.TorusGeometry(0.5, 0.08, 8, 16);
        const ringMaterial = new THREE.MeshBasicMaterial({
            color: 0xffdd00,
            transparent: true,
            opacity: 0.6
        });
        this.ring1 = new THREE.Mesh(ringGeometry, ringMaterial);
        this.mesh.add(this.ring1);
        
        this.ring2 = new THREE.Mesh(ringGeometry, ringMaterial.clone());
        this.ring2.rotation.x = Math.PI / 2;
        this.mesh.add(this.ring2);
        
        this.scene.add(this.mesh);
    }

    // ============================================
    // ANIMATE THROW WITH ENHANCED EFFECTS
    // ============================================
    animate() {
        const animateFrame = () => {
            if (this.progress >= 1) {
                this.explode();
                return;
            }
            
            this.progress += this.speed;
            
            // Smooth trajectory
            this.mesh.position.lerpVectors(this.startPos, this.endPos, this.progress);
            
            // Enhanced arc
            const arcHeight = 4;
            const arc = Math.sin(this.progress * Math.PI) * arcHeight;
            this.mesh.position.y += arc;
            
            // Rotation
            this.mesh.rotation.y += 0.3;
            this.mesh.rotation.x += 0.15;
            
            // Ring rotation
            this.ring1.rotation.z += 0.1;
            this.ring2.rotation.y += 0.15;
            
            // Pulsing glow
            const pulse = Math.sin(this.progress * 20) * 0.3 + 1;
            this.glowMesh.scale.setScalar(pulse);
            this.light.intensity = 2 + pulse;
            
            // Spawn trail particles
            if (Math.random() < 0.5) {
                this.createTrailParticle();
            }
            
            // Update trail particles
            this.updateTrailParticles();
            
            requestAnimationFrame(animateFrame);
        };
        
        animateFrame();
    }

    // ============================================
    // CREATE TRAIL PARTICLE
    // ============================================
    createTrailParticle() {
        const particleGeometry = new THREE.SphereGeometry(0.15, 8, 8);
        const particleMaterial = new THREE.MeshBasicMaterial({
            color: 0xffaa00,
            transparent: true,
            opacity: 0.8
        });
        const particle = new THREE.Mesh(particleGeometry, particleMaterial);
        
        particle.position.copy(this.mesh.position);
        particle.userData.life = 1.0;
        particle.userData.velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 0.05,
            (Math.random() - 0.5) * 0.05,
            (Math.random() - 0.5) * 0.05
        );
        
        this.scene.add(particle);
        this.trailParticles.push(particle);
    }

    // ============================================
    // UPDATE TRAIL PARTICLES
    // ============================================
    updateTrailParticles() {
        this.trailParticles.forEach((particle, index) => {
            particle.userData.life -= 0.05;
            particle.material.opacity = particle.userData.life;
            particle.scale.multiplyScalar(0.95);
            particle.position.add(particle.userData.velocity);
            
            if (particle.userData.life <= 0) {
                this.scene.remove(particle);
                this.trailParticles.splice(index, 1);
            }
        });
    }

    // ============================================
    // ENHANCED EXPLOSION
    // ============================================
    explode() {
        const explosionPos = this.mesh.position.clone();
        
        // Shockwave ring
        this.createShockwave(explosionPos);
        
        // Explosion particles
        for (let i = 0; i < 40; i++) {
            const particleGeometry = new THREE.SphereGeometry(0.12, 6, 6);
            const particleMaterial = new THREE.MeshBasicMaterial({
                color: i % 3 === 0 ? 0xffaa00 : (i % 3 === 1 ? 0xff6600 : 0xffdd00)
            });
            const particle = new THREE.Mesh(particleGeometry, particleMaterial);
            
            particle.position.copy(explosionPos);
            
            const velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 0.5,
                Math.random() * 0.5,
                (Math.random() - 0.5) * 0.5
            );
            
            this.scene.add(particle);
            
            // Animate particle
            let life = 1.0;
            const particleAnim = () => {
                particle.position.add(velocity);
                velocity.y -= 0.015; // Gravity
                velocity.multiplyScalar(0.97); // Drag
                
                life -= 0.03;
                particle.material.opacity = life;
                particle.material.transparent = true;
                particle.scale.multiplyScalar(0.96);
                
                if (life > 0) {
                    requestAnimationFrame(particleAnim);
                } else {
                    this.scene.remove(particle);
                }
            };
            
            particleAnim();
        }
        
        // Spark particles
        for (let i = 0; i < 20; i++) {
            this.createSpark(explosionPos);
        }
        
        // Flash light
        const flashLight = new THREE.PointLight(0xffaa00, 10, 20);
        flashLight.position.copy(explosionPos);
        this.scene.add(flashLight);
        
        let flashIntensity = 10;
        const flashInterval = setInterval(() => {
            flashIntensity *= 0.8;
            flashLight.intensity = flashIntensity;
            
            if (flashIntensity < 0.1) {
                clearInterval(flashInterval);
                this.scene.remove(flashLight);
            }
        }, 30);
        
        // Clean up trail particles
        this.trailParticles.forEach(particle => {
            this.scene.remove(particle);
        });
        this.trailParticles = [];
        
        // Remove ball
        this.scene.remove(this.mesh);
        
        console.log('💥 Dragon ball exploded with enhanced VFX!');
    }

    // ============================================
    // CREATE SHOCKWAVE RING
    // ============================================
    createShockwave(position) {
        const ringGeometry = new THREE.RingGeometry(0.5, 0.7, 32);
        const ringMaterial = new THREE.MeshBasicMaterial({
            color: 0xffaa00,
            transparent: true,
            opacity: 0.8,
            side: THREE.DoubleSide
        });
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.position.copy(position);
        ring.rotation.x = -Math.PI / 2;
        
        this.scene.add(ring);
        
        let scale = 1;
        const shockwaveAnim = () => {
            scale += 0.3;
            ring.scale.setScalar(scale);
            ring.material.opacity = Math.max(0, 0.8 - (scale * 0.08));
            
            if (ring.material.opacity > 0) {
                requestAnimationFrame(shockwaveAnim);
            } else {
                this.scene.remove(ring);
            }
        };
        
        shockwaveAnim();
    }

    // ============================================
    // CREATE SPARK
    // ============================================
    createSpark(position) {
        const sparkGeometry = new THREE.BoxGeometry(0.05, 0.2, 0.05);
        const sparkMaterial = new THREE.MeshBasicMaterial({
            color: 0xffffaa
        });
        const spark = new THREE.Mesh(sparkGeometry, sparkMaterial);
        
        spark.position.copy(position);
        
        const velocity = new THREE.Vector3(
            (Math.random() - 0.5) * 0.8,
            Math.random() * 0.6 + 0.2,
            (Math.random() - 0.5) * 0.8
        );
        
        const rotation = new THREE.Vector3(
            Math.random() * 0.3,
            Math.random() * 0.3,
            Math.random() * 0.3
        );
        
        this.scene.add(spark);
        
        let life = 1.0;
        const sparkAnim = () => {
            spark.position.add(velocity);
            velocity.y -= 0.02; // Gravity
            spark.rotation.x += rotation.x;
            spark.rotation.y += rotation.y;
            spark.rotation.z += rotation.z;
            
            life -= 0.05;
            spark.material.opacity = life;
            spark.material.transparent = true;
            spark.scale.y = Math.max(0.1, life);
            
            if (life > 0) {
                requestAnimationFrame(sparkAnim);
            } else {
                this.scene.remove(spark);
            }
        };
        
        sparkAnim();
    }
}
