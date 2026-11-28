// Asset library: list archetypes from /api/archetypes and preview the selected one in 3D.
import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';
import { cityjsonToGroup, centerGroup } from './cityjson.js';

const canvas = document.getElementById('canvas');
const listEl = document.getElementById('asset-list');
const infoEl = document.getElementById('info');
const placeholderEl = document.getElementById('placeholder');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x14171c);
scene.add(new THREE.AmbientLight(0xffffff, 0.7));
const sun = new THREE.DirectionalLight(0xffffff, 1.2);
sun.position.set(30, 60, 40);
scene.add(sun);

const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 5000);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;

let currentModel = null;

function resize() {
  const { clientWidth: w, clientHeight: h } = canvas.parentElement;
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', () => {
  resize();
  renderer.render(scene, camera);
});

// Render on demand: only when the camera actually moves (OrbitControls 'change').
controls.addEventListener('change', () => renderer.render(scene, camera));

function frameModel(group) {
  if (currentModel) scene.remove(currentModel);
  currentModel = group;
  const size = centerGroup(group);
  scene.add(group);
  camera.near = size / 1000;
  camera.far = size * 100;
  camera.updateProjectionMatrix();
  camera.position.set(size * 0.9, size * 0.7, size * 1.1);
  controls.target.set(0, size * 0.15, 0);
  controls.update();
  renderer.render(scene, camera);
}

function showInfo(item, data) {
  document.getElementById('info-title').textContent = item.title;
  const dl = document.getElementById('info-attributes');
  dl.replaceChildren();
  const firstObject = Object.values(data.CityObjects ?? {})[0] ?? {};
  const rows = [
    ['Fichier', item.file],
    ['Code TABULA', firstObject.attributes?.tabulaCode],
    ...Object.entries(firstObject.attributes ?? {})
      .filter(([k]) => !['tabulaCode', 'implicitGeometryMatrix', 'source', 'dimensions'].includes(k))
      .map(([k, v]) => [k, typeof v === 'object' ? JSON.stringify(v) : String(v)]),
  ];
  for (const [key, value] of rows) {
    if (value == null) continue;
    const dt = document.createElement('dt');
    dt.textContent = key;
    const dd = document.createElement('dd');
    dd.textContent = value;
    dl.append(dt, dd);
  }
  infoEl.hidden = false;
  placeholderEl.style.display = 'none';
}

async function selectAsset(item, li) {
  document.querySelectorAll('#asset-list li').forEach((el) => el.classList.remove('selected'));
  li.classList.add('selected');
  const data = await (await fetch(item.url)).json();
  frameModel(cityjsonToGroup(data));
  showInfo(item, data);
}

async function loadLibrary() {
  const items = await (await fetch('/api/archetypes')).json();
  for (const item of items) {
    const li = document.createElement('li');
    const name = document.createElement('div');
    name.className = 'name';
    name.textContent = item.id;
    li.append(name);
    if (item.tabulaCode) {
      const code = document.createElement('div');
      code.className = 'code';
      code.textContent = `TABULA ${item.tabulaCode} — ${item.objectCount} objet(s)`;
      li.append(code);
    }
    li.addEventListener('click', () => selectAsset(item, li));
    listEl.append(li);
  }
}

resize();
loadLibrary();
controls.update();
renderer.render(scene, camera);
