import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import topology from './topology.json';

const center = new THREE.Vector3(0, 0, 0);
const front = new THREE.Vector3(0, 0, 5.3);

export function createViewer(container) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.05, 60);
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.append(renderer.domElement);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  controls.minDistance = 2.4;
  controls.maxDistance = 10;
  scene.add(new THREE.HemisphereLight(0xd4ffec, 0x18352a, 2.15));
  const light = new THREE.DirectionalLight(0xabffdf, 2.8);
  light.position.set(3, 5, 4);
  scene.add(light);

  let current;
  let wire;
  let wireEnabled = true;

  function render() {
    renderer.render(scene, camera);
  }

  function reset(sample = current?.userData.sample) {
    camera.position.copy(front);
    if (sample) camera.position.x = 1.42;
    controls.target.copy(center);
    controls.update();
    render();
  }

  function display(mesh) {
    if (current) {
      scene.remove(current, wire);
      current.geometry.dispose();
      current.material.map?.dispose();
      current.material.dispose();
      wire.geometry.dispose();
      wire.material.dispose();
    }
    current = mesh;
    wire = new THREE.LineSegments(
      new THREE.WireframeGeometry(mesh.geometry),
      new THREE.LineBasicMaterial({ color: 0x99f3ce, transparent: true, opacity: mesh.userData.sample ? 0.38 : 0.42 })
    );
    wire.visible = wireEnabled;
    scene.add(mesh, wire);
    reset();
  }

  new ResizeObserver(() => {
    const { clientWidth, clientHeight } = container;
    if (!clientWidth || !clientHeight) return;
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(clientWidth, clientHeight);
    render();
  }).observe(container);
  controls.addEventListener('change', render);
  return {
    display, reset,
    setWire(value) {
      wireEnabled = value;
      if (wire) wire.visible = value;
      render();
    },
  };
}

function makeGeometry(positions, uv) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(topology.indices);
  if (uv) geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.center();
  geometry.computeBoundingBox();
  const height = geometry.boundingBox.max.y - geometry.boundingBox.min.y;
  const scale = 2.85 / height;
  geometry.scale(scale, scale, scale);
  geometry.computeVertexNormals();
  return geometry;
}

export function createSample() {
  const mesh = new THREE.Mesh(
    makeGeometry(topology.vertices),
    new THREE.MeshStandardMaterial({ color: 0x34785f, roughness: 0.66, metalness: 0.17, polygonOffset: true, polygonOffsetFactor: 1 })
  );
  mesh.userData.sample = true;
  return mesh;
}

export function createFace(landmarks, photo) {
  const aspect = photo.width / photo.height;
  const positions = [];
  const uv = [];
  for (const { x, y, z } of landmarks.slice(0, topology.vertices.length / 3)) {
    positions.push(x * aspect, -y, -z * aspect);
    uv.push(x, 1 - y);
  }
  const texture = new THREE.CanvasTexture(photo);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const material = new THREE.MeshBasicMaterial({
    map: texture, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1,
  });
  const mesh = new THREE.Mesh(makeGeometry(positions, uv), material);
  mesh.name = 'FaceLab';
  return mesh;
}
