import { AmbientLight, PerspectiveCamera, Scene, Vector2, WebGLRenderer } from 'https://unpkg.com/three@0.122.0/build/three.module.js';
import { GLTFLoader } from 'https://unpkg.com/three@0.122.0/examples/jsm/loaders/GLTFLoader.js';
import { WEBGL } from 'https://unpkg.com/three@0.122.0/examples/jsm/WebGL.js';
for (const elm of document.querySelectorAll("[data-api]")) {
    if (elm.dataset.api !== undefined) {
        const progElm = document.createElement("progress");
        elm.append(progElm);
        const xhr = new XMLHttpRequest();
        xhr.open("GET", "api/" + elm.dataset.api, true);
        xhr.addEventListener("readystatechange", function () {
            if (xhr.readyState === XMLHttpRequest.DONE) {
                if (xhr.status === 200) {
                    elm.innerHTML = xhr.responseText;
                }
                else {
                    elm.innerHTML = "Unknown";
                }
            }
        });
        xhr.send();
    }
}
if (WEBGL.isWebGLAvailable()) {
    const size = new Vector2(626, 330);
    const scene = new Scene();
    const ambient = new AmbientLight(0xffffff, 2.0);
    scene.add(ambient);
    const renderer = new WebGLRenderer({ alpha: true });
    renderer.setSize(size.x, size.y);
    const camera = new PerspectiveCamera(50, size.x / size.y, 0.1, 1000);
    camera.position.set(42.640, 7, 0);
    camera.rotation.set(Math.PI / -2, Math.PI / 2, Math.PI / 2);
    const loader = new GLTFLoader();
    loader.load("ph16.glb", function (gltf) {
        const model = gltf.scene;
        scene.add(model);
        const parent = document.getElementById("banner");
        parent.appendChild(renderer.domElement);
        function animate() {
            requestAnimationFrame(animate);
            renderer.render(scene, camera);
        }
        animate();
    });
}
//# sourceMappingURL=index.js.map