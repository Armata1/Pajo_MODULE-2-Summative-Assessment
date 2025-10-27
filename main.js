const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000010);

const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0, 15, 25);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
document.body.appendChild(renderer.domElement);

const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.1;

const ambient = new THREE.AmbientLight(0x404040);
scene.add(ambient);

const point = new THREE.PointLight(0x00ffff, 1.5, 100);
point.position.set(0, 15, 0);
scene.add(point);

const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(20, 10),
  new THREE.MeshPhongMaterial({ color: 0x111133, side: THREE.DoubleSide })
);
floor.rotation.x = -Math.PI / 2;
scene.add(floor);

const paddle1 = new THREE.Mesh(
  new THREE.BoxGeometry(0.5, 1, 3),
  new THREE.MeshLambertMaterial({ color: 0x00ffff })
);
paddle1.position.set(-9, 0.5, 0);
scene.add(paddle1);

const paddle2 = new THREE.Mesh(
  new THREE.BoxGeometry(0.5, 1, 3),
  new THREE.MeshLambertMaterial({ color: 0xff00ff })
);
paddle2.position.set(9, 0.5, 0);
scene.add(paddle2);

const ball = new THREE.Mesh(
  new THREE.SphereGeometry(0.5, 16, 16),
  new THREE.MeshBasicMaterial({ color: 0xffffff })
);
ball.position.set(0, 0.5, 0);
scene.add(ball);

const ring = new THREE.Mesh(
  new THREE.TorusGeometry(2, 0.1, 16, 32),
  new THREE.MeshBasicMaterial({ color: 0xffff00 })
);
ring.position.y = 0.1;
ring.rotation.x = Math.PI / 2;
scene.add(ring);

const grid = new THREE.GridHelper(20, 20, 0x00ffff, 0xff00ff);
scene.add(grid);

const border = new THREE.LineSegments(
  new THREE.EdgesGeometry(new THREE.BoxGeometry(20, 5, 10)),
  new THREE.LineBasicMaterial({ color: 0x00ffff })
);
border.position.y = 2.5;
scene.add(border);

const starsGeo = new THREE.BufferGeometry();
const starCount = 500;
const starPos = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i++) {
  starPos[i * 3] = (Math.random() - 0.5) * 100;
  starPos[i * 3 + 1] = Math.random() * 50 + 5;
  starPos[i * 3 + 2] = (Math.random() - 0.5) * 100;
}
starsGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
const stars = new THREE.Points(starsGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.5 }));
scene.add(stars);

let ballVel = { x: 0.12, z: 0.08 };
let keys = {};
window.addEventListener("keydown", e => keys[e.code] = true);
window.addEventListener("keyup", e => keys[e.code] = false);

function animate() {
  requestAnimationFrame(animate);

  if (keys["KeyW"]) paddle1.position.z -= 0.2;
  if (keys["KeyS"]) paddle1.position.z += 0.2;
  if (keys["ArrowUp"]) paddle2.position.z -= 0.2;
  if (keys["ArrowDown"]) paddle2.position.z += 0.2;

  paddle1.position.z = THREE.MathUtils.clamp(paddle1.position.z, -3.5, 3.5);
  paddle2.position.z = THREE.MathUtils.clamp(paddle2.position.z, -3.5, 3.5);

  ball.position.x += ballVel.x;
  ball.position.z += ballVel.z;

  if (ball.position.z > 4.5 || ball.position.z < -4.5) ballVel.z *= -1;
  if (ball.position.x < -8.5 && Math.abs(ball.position.z - paddle1.position.z) < 2) ballVel.x *= -1.05;
  if (ball.position.x > 8.5 && Math.abs(ball.position.z - paddle2.position.z) < 2) ballVel.x *= -1.05;

  if (ball.position.x < -10 || ball.position.x > 10) {
    ball.position.set(0, 0.5, 0);
    ballVel = { x: (Math.random() > 0.5 ? 0.12 : -0.12), z: 0.08 };
  }

  ball.rotation.y += 0.05;
  ring.rotation.z += 0.01;
  stars.rotation.y += 0.0005;

  controls.update();
  renderer.render(scene, camera);
}
animate();

window.addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});