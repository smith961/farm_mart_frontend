import * as THREE from 'three';

export default function createFarm() {
  const farm = new THREE.Group();
  const box = new THREE.BoxGeometry(1, 1, 1);
  const sphere = new THREE.SphereGeometry(1, 11, 7);
  const foliage = new THREE.IcosahedronGeometry(1, 1);
  const cylinder = new THREE.CylinderGeometry(1, 1, 1, 12);
  const materials = new Map();

  function material(color) {
    if (!materials.has(color)) materials.set(color, new THREE.MeshStandardMaterial({ color, roughness: 0.92 }));
    return materials.get(color);
  }

  function mesh(parent, geometry, color, x, y, z, width = 1, height = 1, depth = 1) {
    const part = new THREE.Mesh(geometry, material(color));
    part.position.set(x, y, z);
    part.scale.set(width, height, depth);
    part.castShadow = true;
    part.receiveShadow = true;
    parent.add(part);
    return part;
  }

  function block(parent, color, x, y, z, width, height, depth) {
    return mesh(parent, box, color, x, y, z, width, height, depth);
  }

  function oval(parent, color, x, y, z, width, height, depth, geometry = sphere) {
    return mesh(parent, geometry, color, x, y, z, width, height, depth);
  }

  const boundary = [
    [-4.6, -2.5], [-3.65, -3.42], [-1.35, -3.62], [1.35, -3.48], [3.78, -3.05],
    [4.55, -1.7], [4.46, 1.56], [3.55, 2.98], [1.4, 3.48], [-1.18, 3.36],
    [-3.75, 2.85], [-4.6, 1.45],
  ];
  const turfShape = new THREE.Shape(boundary.map(([x, z]) => new THREE.Vector2(x, -z)));
  for (const [color, y, thickness, bevel, scale] of [
    ['#503829', -1.14, .52, .18, .94],
    ['#805438', -.75, .52, .12, .99],
    ['#72a459', -.28, .21, .07, 1],
  ]) {
    const slab = new THREE.ExtrudeGeometry(turfShape, {
      depth: thickness, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1, steps: 1,
    });
    slab.rotateX(-Math.PI / 2);
    mesh(farm, slab, color, 0, y, 0, scale, 1, scale);
  }

  const pathShape = new THREE.Shape([
    [-3.5, .44], [-2.9, .78], [-2.25, 1.15], [-1.89, 2.06], [-1.68, 3.26],
    [-.8, 3.34], [-1.04, 1.82], [-1.58, .57], [-2.51, -.19], [-3.26, -.42],
  ].map(([x, z]) => new THREE.Vector2(x, -z)));
  const path = new THREE.ShapeGeometry(pathShape);
  path.rotateX(-Math.PI / 2);
  mesh(farm, path, '#bb9b69', 0, .013, 0).castShadow = false;

  const barn = new THREE.Group();
  barn.position.set(-2.02, 0, -1.33);
  barn.rotation.y = -.13;
  farm.add(barn);
  block(barn, '#ad5138', 0, .85, 0, 2.55, 1.7, 1.85);
  const gable = new THREE.Shape([new THREE.Vector2(-1.28, 0), new THREE.Vector2(1.28, 0), new THREE.Vector2(0, .81)]);
  mesh(barn, new THREE.ExtrudeGeometry(gable, { depth: 1.85, bevelEnabled: false }), '#c76546', 0, 1.7, -.925);
  for (const side of [-1, 1]) {
    const roof = block(barn, '#293c38', side * .69, 2.12, 0, 1.67, .14, 2.19);
    roof.rotation.z = -side * .56;
    const trim = block(barn, '#e3c49a', side * .69, 2.06, 1.05, 1.65, .09, .09);
    trim.rotation.z = -side * .56;
  }
  for (const x of [-1.19, 1.19]) block(barn, '#f1d6ad', x, .82, .952, .14, 1.65, .09);
  for (let index = -4; index <= 4; index++) {
    block(barn, '#964732', index * .25, .88, .94, .036, 1.61, .025);
  }
  block(barn, '#efcf9d', 0, .6, .986, 1.22, 1.2, .082);
  block(barn, '#633c2c', 0, .57, 1.037, 1.02, 1.09, .052);
  block(barn, '#996448', 0, .57, 1.071, .043, 1.08, .035);
  for (const side of [-1, 1]) {
    const brace = block(barn, '#d3a477', side * .25, .54, 1.082, .08, .98, .04);
    brace.rotation.z = side * .46;
  }
  block(barn, '#e7cd9c', 0, 1.91, 1.0, .53, .45, .07);
  block(barn, '#46726c', 0, 1.91, 1.049, .36, .3, .05);
  block(barn, '#d9c9a3', 0, 1.91, 1.08, .032, .31, .029);
  block(barn, '#ebce9f', 1.287, 1.15, -.17, .09, .5, .7);
  block(barn, '#567974', 1.344, 1.15, -.17, .035, .35, .54);

  function tree(x, z, size, color) {
    mesh(farm, cylinder, '#765434', x, size * .45, z, size * .105, size * .9, size * .105);
    oval(farm, color, x, size * 1.1, z, size * .52, size * .65, size * .5, foliage);
    oval(farm, '#89ab57', x - size * .18, size * 1.28, z - size * .11, size * .31, size * .42, size * .28, foliage);
  }
  tree(-3.91, -1.83, 1.1, '#49804d');
  tree(-3.72, 1.48, .85, '#518b51');
  tree(.44, -2.62, 1.14, '#4e8650');
  tree(3.37, -2.17, .97, '#58834d');

  function fence(points) {
    points.forEach(([x, z], index) => {
      block(farm, '#e1bd82', x, .33, z, .105, .68, .105);
      if (!index) return;
      const [lastX, lastZ] = points[index - 1];
      const length = Math.hypot(x - lastX, z - lastZ);
      for (const y of [.24, .49]) {
        const rail = block(farm, '#c49a64', (x + lastX) / 2, y, (z + lastZ) / 2, length, .085, .068);
        rail.rotation.y = Math.atan2(lastZ - z, x - lastX);
      }
    });
  }
  fence([[.59, -1.93], [1.65, -1.83], [2.84, -1.66], [3.79, -1.50], [3.81, -.27], [3.74, .93], [3.52, 2]]);
  fence([[.05, 2.55], [1.14, 2.69], [2.26, 2.56]]);

  function cow(x, z, scale, rotation, coat) {
    const animal = new THREE.Group();
    animal.position.set(x, 0, z);
    animal.scale.setScalar(scale);
    animal.rotation.y = rotation;
    farm.add(animal);
    oval(animal, coat, -.04, .69, 0, .65, .36, .33);
    oval(animal, '#f1dabb', -.28, .74, .253, .27, .25, .086);
    oval(animal, '#f1dabb', .19, .8, -.283, .22, .19, .076);
    for (const legX of [-.41, .35]) for (const legZ of [-.21, .21]) {
      block(animal, coat, legX, .29, legZ, .145, .58, .145);
      block(animal, '#433833', legX, .075, legZ, .16, .15, .16);
    }
    oval(animal, coat, .51, .81, 0, .29, .31, .24);
    oval(animal, '#fff0d5', .64, .91, 0, .24, .275, .24);
    oval(animal, '#bb7e72', .81, .78, 0, .18, .135, .217);
    for (const side of [-1, 1]) {
      const ear = oval(animal, coat, .59, 1.04, side * .237, .13, .07, .146);
      ear.rotation.x = side * .28;
      oval(animal, '#292621', .722, .961, side * .202, .035, .036, .027);
      oval(animal, '#73514a', .956, .808, side * .09, .02, .025, .023);
    }
    const tail = block(animal, coat, -.655, .65, -.01, .075, .49, .075);
    tail.rotation.z = -.29;
  }
  cow(1.36, .99, 1.03, -.36, '#9c5536');
  cow(2.65, -.32, .86, -2.34, '#5c4840');
  cow(.14, .65, .65, -.74, '#bc784c');

  for (const [x, z] of [[-3.26, 1.9], [-2.78, 2.27], [-3.44, 2.43]]) {
    const bale = mesh(farm, cylinder, '#ccab58', x, .21, z, .21, .56, .21);
    bale.rotation.z = Math.PI / 2;
    for (const offset of [-.17, .17]) {
      const binding = mesh(farm, cylinder, '#b68c43', x + offset, .213, z, .215, .028, .215);
      binding.rotation.z = Math.PI / 2;
    }
  }

  const tufts = [[-3.9, .42], [-3.68, 1.41], [-2.58, 2.58], [-4, -1.09], [-.54, 2.2],
    [1.82, 3.04], [2.9, 2.6], [3.7, 1.48], [4.02, .49], [3.72, -.74], [.64, -1.3], [1.45, -2.55], [2.31, -2.4]];
  for (const [x, z] of tufts) {
    for (const side of [-1, 0, 1]) {
      const blade = block(farm, side ? '#91b966' : '#5d904d', x + side * .065, .11, z, .042, side ? .17 : .24, .067);
      blade.rotation.z = -side * .35;
    }
  }
  return farm;
}
