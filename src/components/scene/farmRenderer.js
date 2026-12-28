import * as THREE from 'three';

function createCanvasRenderer(farm) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas rendering is unavailable');

  const faces = [];
  const sun = new THREE.Vector3(-.45, .85, .45).normalize();
  const edge = new THREE.Vector3();
  const light = new THREE.Color();
  const point = new THREE.Vector3();
  const view = new THREE.Vector3();
  farm.updateMatrixWorld(true);

  farm.traverse((part) => {
    if (!part.isMesh) return;
    const { index, attributes } = part.geometry;
    const position = attributes.position;
    const count = index ? index.count : position.count;
    for (let offset = 0; offset < count; offset += 3) {
      const vertices = [0, 1, 2].map((corner) => new THREE.Vector3()
        .fromBufferAttribute(position, index ? index.getX(offset + corner) : offset + corner)
        .applyMatrix4(part.matrixWorld));
      const [a, b, c] = vertices;
      const normal = new THREE.Vector3().subVectors(b, a).cross(edge.subVectors(c, a)).normalize();
      const center = new THREE.Vector3().add(a).add(b).add(c).multiplyScalar(1 / 3);
      const color = light.copy(part.material.color).multiplyScalar(.61 + Math.max(0, normal.dot(sun)) * .44).getStyle();
      faces.push({ vertices, center, normal, color, depth: 0 });
    }
  });

  return {
    canvas,
    mode: 'canvas',
    resize(width, height) {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
    },
    render(camera) {
      const { width, height } = canvas;
      camera.updateMatrixWorld();
      camera.getWorldDirection(view).negate();
      const visible = faces.filter((face) => face.normal.dot(view) > 0.0001);
      for (const face of visible) face.depth = point.copy(face.center).applyMatrix4(camera.matrixWorldInverse).z;
      visible.sort((left, right) => left.depth - right.depth);
      context.clearRect(0, 0, width, height);
      context.lineWidth = .65;
      context.lineJoin = 'round';
      for (const face of visible) {
        context.beginPath();
        face.vertices.forEach((vertex, index) => {
          point.copy(vertex).project(camera);
          const x = (point.x + 1) * width / 2;
          const y = (1 - point.y) * height / 2;
          if (index === 0) context.moveTo(x, y);
          else context.lineTo(x, y);
        });
        context.closePath();
        context.fillStyle = face.color;
        context.strokeStyle = face.color;
        context.fill();
        context.stroke();
      }
    },
    dispose() {},
  };
}

export default function createFarmRenderer(scene, farm) {
  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' });
    if (!context) return createCanvasRenderer(farm);
    const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.shadowMap.enabled = true;
    return {
      canvas,
      mode: 'webgl',
      resize: (width, height) => renderer.setSize(width, height, false),
      render: (camera) => renderer.render(scene, camera),
      dispose: () => renderer.dispose(),
    };
  } catch {
    return createCanvasRenderer(farm);
  }
}
