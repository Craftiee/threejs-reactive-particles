import * as THREE from 'three';


//Setup scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0a1a);



//Setup camera
const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);

camera.position.z = 30;


//Setup renderer
const renderer = new THREE.WebGLRenderer({
    canvas: document.getElementById('particles'),
    antialias: true
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);

//Setup particle system
const particleCount = 5000;

//Create arrays for position and color data
const positions = new Float32Array(particleCount * 3); //x ,y, z for each particle
const colors = new Float32Array(particleCount * 3); //r, g, b per particle

//Particle arrangement and color
for (let i = 0; i < particleCount; i++) {
    //Arrange particles in a random cube like shape
    positions[i * 3] = (Math.random() - 0.5) * 50; //x
    positions[i * 3 + 1] = (Math.random() - 0.5) * 50; //y
    positions[i * 3 + 2] = (Math.random() - 0.5) * 50; //z

    //Set particle colors randomly in cyan/purple
    colors[i * 3] = Math.random() * 0.3;  //r
    colors[i * 3 + 1] = Math.random() * 0.5 + 0.5;  //g
    colors[i * 3 + 2] = Math.random() * 0.5 + 0.5;  //b
}

const originalPositions = new Float32Array(positions);

const geometry = new THREE.BufferGeometry();
geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

//Create material and add to scene
const material = new THREE.PointsMaterial({
    size: 0.15,
    vertexColors: true,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending,
    depthWrite: false
});

const particleSystem = new THREE.Points(geometry, material);
scene.add(particleSystem);


//Mouse tracking
const mouse = new THREE.Vector2(0, 0);

window.addEventListener('mousemove', (event) => {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
});


//Particle animation
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);

    const elapsed = clock.getElapsedTime();
    const positionArray = geometry.attributes.position.array;

    for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3

        //Gentle wave
        positionArray[i3 + 1] += Math.sin(elapsed + originalPositions[i3]) * 0.003;

        //Set radius of mouse position
        const dx = mouse.x * 25 - positionArray[i3];
        const dy = mouse.y * 25 - positionArray[i3 + 1];
        const distance = Math.sqrt(dx * dx + dy * dy);

        //Pulls within radius
        if (distance < 10) {
            const force = (10 - distance) /10 //set pull force, 1 at cursor, 0 at edge (10)
            positionArray[i3] += dx * force * 0.02;
            positionArray[i3 + 1] += dy * force * 0.02;
        }


        //Push back to original position
        positionArray[i3] += (originalPositions[i3] - positionArray[i3]) * 0.01;
        positionArray[i3 + 1] += (originalPositions[i3 + 1] - positionArray[i3 + 1]) * 0.01;
        positionArray[i3 + 2] += (originalPositions[i3 + 2] - positionArray[i3 + 2]) * 0.01;

    }



    //Tell Threejs to update
    geometry.attributes.position.needsUpdate = true;

    //Rotate the whole particle system
    particleSystem.rotation.y += 0.001;

    //Render the scene with the camera
    renderer.render(scene, camera);
}

//Resize handler on webpage
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});


animate();