import { AmbientLight, PerspectiveCamera, Scene, Vector2, WebGLRenderer } from 'three';
import WebGL from 'three/addons/capabilities/WebGL.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export async function initBanner(): Promise<void> {
  if (!WebGL.isWebGL2Available()) {
    return;
  }

  const parent = document.getElementById('banner');
  if (!parent) {
    return;
  }

  const size = new Vector2(626, 330);
  const scene = new Scene();
  const ambient = new AmbientLight(0xffffff, 2.0);
  scene.add(ambient);

  const renderer = new WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(size.x, size.y, false);

  const camera = new PerspectiveCamera(50, size.x / size.y, 0.1, 1000);
  camera.position.set(42.64, 7, 0);
  camera.rotation.set(Math.PI / -2, Math.PI / 2, Math.PI / 2);

  const loader = new GLTFLoader();
  try {
    const gltf = await loader.loadAsync('/ph16.glb');
    scene.add(gltf.scene);
    renderer.render(scene, camera);
    renderer.domElement.addEventListener('webglcontextrestored', () => {
      renderer.render(scene, camera);
    });
    parent.appendChild(renderer.domElement);
  } catch (err) {
    renderer.dispose();
    throw err;
  }
}
