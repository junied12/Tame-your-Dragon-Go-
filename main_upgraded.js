// ============================================
// MAIN.JS - Entry Point & Scene Setup (UPGRADED)
// ============================================

// ============================================
// GLOBAL VARIABLES
// ============================================
let scene, camera, renderer;
let player, gameManager;

// ============================================
// INITIALIZATION
// ============================================
function init() {
    console.log('🎮 Initializing Dragon Taming Game...');
    
    // Create scene
    scene = new THREE.Scene();
    
    // Create camera
    camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );
    camera.position.set(0, 10, 20);
    
    // Create renderer with enhanced settings
    renderer = new THREE.WebGLRenderer({ 
        antialias: true,
        powerPreference: "high-performance"
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    
    // Enhanced shadow settings
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    
    // Professional rendering settings
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.physicallyCorrectLights = true;
    
    document.getElementById('gameCanvas').appendChild(renderer.domElement);
    
    // Setup enhanced sky and fog
    setupSkyAndFog();
    
    // Setup lighting
    setupLighting();
    
    // Create world
    createWorld();
    
    // Create player
    player = new Player(scene, camera);
    
    // Create game manager
    gameManager = new GameManager(scene, camera, player);
    gameManager.init();
    
    // Handle window resize
    window.addEventListener('resize', onWindowResize);
    
    // Start game loop
    animate();
    
    console.log('✅ Game initialized successfully!');
}

// ============================================
// ENHANCED SKY & FOG
// ============================================
function setupSkyAndFog() {
    // Gradient skybox using shader
    const skyGeo = new THREE.SphereGeometry(500, 32, 15);
    const skyMat = new THREE.ShaderMaterial({
        side: THREE.BackSide,
        vertexShader: `
            varying vec3 vWorldPosition;
            void main() {
                vec4 worldPosition = modelMatrix * vec4(position, 1.0);
                vWorldPosition = worldPosition.xyz;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
        `,
        fragmentShader: `
            uniform vec3 topColor;
            uniform vec3 bottomColor;
            uniform float offset;
            uniform float exponent;
            varying vec3 vWorldPosition;
            void main() {
                float h = normalize(vWorldPosition + offset).y;
                gl_FragColor = vec4(mix(bottomColor, topColor, max(pow(max(h, 0.0), exponent), 0.0)), 1.0);
            }
        `,
        uniforms: {
            topColor: { value: new THREE.Color(0x0077ff) },
            bottomColor: { value: new THREE.Color(0xffffff) },
            offset: { value: 33 },
            exponent: { value: 0.6 }
        }
    });
    
    const sky = new THREE.Mesh(skyGeo, skyMat);
    scene.add(sky);
    
    // Volumetric fog
    scene.fog = new THREE.FogExp2(0xccddff, 0.008);
}

// ============================================
// ENHANCED LIGHTING SETUP
// ============================================
function setupLighting() {
    // Ambient light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);
    
    // Directional light (sun) with improved settings
    const sunLight = new THREE.DirectionalLight(0xfff4e6, 1.2);
    sunLight.position.set(50, 100, 50);
    sunLight.castShadow = true;
    
    // Enhanced shadow settings for softer, more realistic shadows
    sunLight.shadow.camera.left = -60;
    sunLight.shadow.camera.right = 60;
    sunLight.shadow.camera.top = 60;
    sunLight.shadow.camera.bottom = -60;
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 250;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.bias = -0.0001;
    sunLight.shadow.radius = 4; // Soft shadow edges
    
    scene.add(sunLight);
    
    // Hemisphere light for better outdoor feel
    const hemisphereLight = new THREE.HemisphereLight(0x87CEEB, 0x6b8e4e, 0.6);
    scene.add(hemisphereLight);
    
    // Subtle fill light
    const fillLight = new THREE.DirectionalLight(0xadd8e6, 0.3);
    fillLight.position.set(-50, 30, -50);
    scene.add(fillLight);
}

// ============================================
// ENHANCED WORLD CREATION
// ============================================
function createWorld() {
    // Enhanced terrain with noise-based elevation
    const groundSize = 200;
    const segments = 100;
    const groundGeometry = new THREE.PlaneGeometry(groundSize, groundSize, segments, segments);
    
    // Apply perlin-like noise for natural terrain
    const vertices = groundGeometry.attributes.position.array;
    for (let i = 0; i < vertices.length; i += 3) {
        const x = vertices[i];
        const z = vertices[i + 1];
        
        // Multi-octave noise for natural terrain
        let height = 0;
        height += Math.sin(x * 0.05) * Math.cos(z * 0.05) * 2;
        height += Math.sin(x * 0.1) * Math.cos(z * 0.1) * 1;
        height += Math.sin(x * 0.2) * Math.cos(z * 0.2) * 0.5;
        height += Math.random() * 0.3; // Small random variation
        
        vertices[i + 2] = height;
    }
    groundGeometry.attributes.position.needsUpdate = true;
    groundGeometry.computeVertexNormals();
    
    // Enhanced grass material with texture-like appearance
    const groundMaterial = new THREE.MeshStandardMaterial({
        color: 0x5a7d3f,
        roughness: 0.95,
        metalness: 0.0,
        flatShading: false
    });
    
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    
    scene.add(ground);
    
    // Add enhanced vegetation
    createEnhancedTrees();
    createEnhancedRocks();
    createGrassPatches();
    
    console.log('🌍 Enhanced world created!');
}

// ============================================
// ENHANCED TREES
// ============================================
function createEnhancedTrees() {
    const treeCount = 25;
    
    for (let i = 0; i < treeCount; i++) {
        const tree = new THREE.Group();
        
        // Trunk with texture-like detail
        const trunkHeight = 3 + Math.random() * 2;
        const trunkGeometry = new THREE.CylinderGeometry(
            0.3, 0.45, trunkHeight, 8
        );
        const trunkMaterial = new THREE.MeshStandardMaterial({
            color: 0x4a3728,
            roughness: 0.95,
            metalness: 0.0
        });
        const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
        trunk.position.y = trunkHeight / 2;
        trunk.castShadow = true;
        trunk.receiveShadow = true;
        tree.add(trunk);
        
        // Multi-layer foliage for depth
        const layers = 3;
        for (let j = 0; j < layers; j++) {
            const leafSize = 2.5 - (j * 0.5);
            const leafHeight = 3.5 + (j * 0.8);
            const leavesGeometry = new THREE.ConeGeometry(leafSize, leafHeight, 8);
            const leavesMaterial = new THREE.MeshStandardMaterial({
                color: j === 0 ? 0x2d5016 : 0x3a6b1f,
                roughness: 0.9,
                metalness: 0.0
            });
            const leaves = new THREE.Mesh(leavesGeometry, leavesMaterial);
            leaves.position.y = trunkHeight + (j * 1.5) + leafHeight / 2;
            leaves.castShadow = true;
            leaves.receiveShadow = true;
            tree.add(leaves);
        }
        
        // Random position (avoid center)
        const angle = Math.random() * Math.PI * 2;
        const distance = 20 + Math.random() * 60;
        tree.position.set(
            Math.cos(angle) * distance,
            0,
            Math.sin(angle) * distance
        );
        
        // Random rotation for variety
        tree.rotation.y = Math.random() * Math.PI * 2;
        
        // Slight random scale
        const scale = 0.8 + Math.random() * 0.4;
        tree.scale.setScalar(scale);
        
        scene.add(tree);
    }
}

// ============================================
// ENHANCED ROCKS
// ============================================
function createEnhancedRocks() {
    const rockCount = 40;
    
    for (let i = 0; i < rockCount; i++) {
        // Create irregular rock shape
        const rockGroup = new THREE.Group();
        const rockCount = 2 + Math.floor(Math.random() * 3);
        
        for (let j = 0; j < rockCount; j++) {
            const size = (0.5 + Math.random() * 1.2) / rockCount;
            const rockGeometry = new THREE.DodecahedronGeometry(size, 0);
            const rockMaterial = new THREE.MeshStandardMaterial({
                color: 0x7a7a7a,
                roughness: 0.98,
                metalness: 0.1
            });
            
            const rock = new THREE.Mesh(rockGeometry, rockMaterial);
            rock.position.set(
                (Math.random() - 0.5) * size,
                (Math.random() - 0.5) * size * 0.5,
                (Math.random() - 0.5) * size
            );
            rock.rotation.set(
                Math.random() * Math.PI,
                Math.random() * Math.PI,
                Math.random() * Math.PI
            );
            rock.scale.set(
                1 + Math.random() * 0.5,
                0.7 + Math.random() * 0.6,
                1 + Math.random() * 0.5
            );
            rock.castShadow = true;
            rock.receiveShadow = true;
            
            rockGroup.add(rock);
        }
        
        // Position in world
        rockGroup.position.set(
            (Math.random() - 0.5) * 90,
            0.3,
            (Math.random() - 0.5) * 90
        );
        
        scene.add(rockGroup);
    }
}

// ============================================
// GRASS PATCHES (VISUAL DETAIL)
// ============================================
function createGrassPatches() {
    const patchCount = 50;
    
    for (let i = 0; i < patchCount; i++) {
        const grassGroup = new THREE.Group();
        const bladesPerPatch = 8;
        
        for (let j = 0; j < bladesPerPatch; j++) {
            const bladeGeometry = new THREE.PlaneGeometry(0.15, 0.6);
            const bladeMaterial = new THREE.MeshStandardMaterial({
                color: 0x4a7c2f,
                side: THREE.DoubleSide,
                roughness: 0.9,
                metalness: 0.0,
                transparent: true,
                opacity: 0.9
            });
            
            const blade = new THREE.Mesh(bladeGeometry, bladeMaterial);
            blade.position.set(
                (Math.random() - 0.5) * 0.8,
                0.3,
                (Math.random() - 0.5) * 0.8
            );
            blade.rotation.y = Math.random() * Math.PI * 2;
            blade.rotation.x = (Math.random() - 0.5) * 0.3;
            
            grassGroup.add(blade);
        }
        
        // Position patches
        grassGroup.position.set(
            (Math.random() - 0.5) * 80,
            0,
            (Math.random() - 0.5) * 80
        );
        
        scene.add(grassGroup);
    }
}

// ============================================
// WINDOW RESIZE
// ============================================
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// ============================================
// GAME LOOP
// ============================================
function animate() {
    requestAnimationFrame(animate);
    
    // Update game systems
    player.update();
    gameManager.update();
    
    // Update UI
    player.updateUI();
    
    // Render scene
    renderer.render(scene, camera);
}

// ============================================
// START GAME
// ============================================
window.addEventListener('load', () => {
    init();
});

// ============================================
// DEBUG HELPERS
// ============================================
window.debugInfo = function() {
    console.log('=== DEBUG INFO ===');
    console.log('Player Position:', player.getPosition());
    console.log('Player Health:', player.health);
    console.log('Stored Dragon:', player.storedDragon);
    console.log('Spawned Dragon:', player.spawnedDragon);
    console.log('Wild Dragons:', gameManager.getWildDragons().length);
    console.log('Total Tamed:', player.totalTamed);
};

console.log('💡 Type debugInfo() in console for game state');
