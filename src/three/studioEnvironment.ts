import * as THREE from 'three';

export function createStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const studioScene = new THREE.Scene();
  studioScene.background = new THREE.Color('#EFEFF4');

  const addPanel = (
    w: number,
    h: number,
    color: THREE.ColorRepresentation,
    intensity: number,
    pos: [number, number, number],
    lookAt: [number, number, number] = [0, 0, 0]
  ) => {
    const c = new THREE.Color(color).multiplyScalar(intensity);
    const mat = new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(...pos);
    mesh.lookAt(...lookAt);
    studioScene.add(mesh);
  };

  addPanel(14, 10, '#FFFFFF', 3.1, [0, 9, 2]);
  addPanel(8, 10, '#FFFFFF', 2.3, [-9, 3, 4]);
  addPanel(8, 9, '#FFF8FB', 1.65, [9, 2, 3]);
  addPanel(10, 1.0, '#FF81F3', 0.9, [0, -5.5, 6]);
  addPanel(12, 12, '#18181E', 1.0, [-8, -4, -6]);
  addPanel(12, 12, '#18181E', 1.0, [8, -4, -6]);
  addPanel(16, 8, '#16161C', 1.0, [0, 2, -10]);

  const envRT = pmrem.fromScene(studioScene, 0.035);
  pmrem.dispose();
  return envRT.texture;
}

export function createContactShadow(): THREE.Mesh {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(256, 256, 22, 256, 256, 244);
  grad.addColorStop(0.0, 'rgba(10, 10, 12, 0.34)');
  grad.addColorStop(0.42, 'rgba(10, 10, 12, 0.16)');
  grad.addColorStop(0.76, 'rgba(10, 10, 12, 0.04)');
  grad.addColorStop(1.0, 'rgba(10, 10, 12, 0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;

  const geo = new THREE.PlaneGeometry(4.2, 3.0);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    opacity: 0.7,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(0, -1.05, 0);
  return mesh;
}
