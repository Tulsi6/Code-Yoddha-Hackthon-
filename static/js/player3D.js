const container = document.getElementById("warrior-scene");

if (!container) {
    console.error("Warrior scene container not found!");
} else if (typeof THREE === "undefined") {
    console.error("Three.js library not loaded!");
} else {

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x101a35);

    const camera = new THREE.PerspectiveCamera(
        45,
        container.clientWidth / container.clientHeight,
        0.1,
        100
    );

    camera.position.set(0, 2.5, 8);
    camera.lookAt(0, 1.5, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;

    container.appendChild(renderer.domElement);

    // Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 1.5));

    const light = new THREE.PointLight(0xffc45c, 3);
    light.position.set(3, 5, 5);
    scene.add(light);

    // Warrior group
    const warrior = new THREE.Group();
    scene.add(warrior);

    const blue = new THREE.MeshStandardMaterial({
        color: 0x244b9b,
        metalness: 0.6,
        roughness: 0.3
    });

    const gold = new THREE.MeshStandardMaterial({
        color: 0xffbd42,
        metalness: 0.7,
        roughness: 0.25
    });

    const skin = new THREE.MeshStandardMaterial({
        color: 0xffc99b
    });

    function addPart(geometry, material, x, y, z) {
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        warrior.add(mesh);
        return mesh;
    }

    // Body
    addPart(new THREE.BoxGeometry(1.2, 1.4, 0.65), blue, 0, 1.7, 0);

    // Head
    addPart(new THREE.SphereGeometry(0.42, 32, 32), skin, 0, 2.8, 0);

    // Golden helmet
    addPart(new THREE.ConeGeometry(0.5, 0.8, 4), gold, 0, 3.35, 0);

    // Arms
    addPart(new THREE.BoxGeometry(0.35, 1.1, 0.4), gold, -0.85, 1.8, 0);
    addPart(new THREE.BoxGeometry(0.35, 1.1, 0.4), gold, 0.85, 1.8, 0);

    // Legs
    addPart(new THREE.BoxGeometry(0.4, 1.1, 0.45), blue, -0.3, 0.45, 0);
    addPart(new THREE.BoxGeometry(0.4, 1.1, 0.45), blue, 0.3, 0.45, 0);

    // Magical platform
    const platform = new THREE.Mesh(
        new THREE.CylinderGeometry(1.6, 1.8, 0.2, 48),
        new THREE.MeshStandardMaterial({
            color: 0x4933a8,
            emissive: 0x3922aa,
            emissiveIntensity: 0.8
        })
    );

    platform.position.y = -0.2;
    scene.add(platform);

    // Animation
    function animate() {
        requestAnimationFrame(animate);

        warrior.rotation.y += 0.008;
        warrior.position.y = Math.sin(Date.now() * 0.002) * 0.08;

        renderer.render(scene, camera);
    }

    animate();

    // Responsive resizing
    window.addEventListener("resize", () => {
        const width = container.clientWidth;
        const height = container.clientHeight;

        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
    });
}
