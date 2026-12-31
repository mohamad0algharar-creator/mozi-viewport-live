// ============================================================
//  scene.js — هاد الملف اللي بيعدّله موزي لايف
//  كل تعديل بينحفظ هون، والصفحة بتعيد التحميل لحالها فوراً.
//  الحركة كلها دالة برقم الفريم (مثل Remotion): نفس الفريم = نفس الصورة.
// ============================================================

export const PARAMS = {
  trainColor: 0x1d4d33,      // لون القاطرة
  wagonColors: [0xb03a2e, 0x1f6f6b, 0xd9a441, 0x2e4a7a],
  treeCount: 0,
  treeScale: 1.0,
  snowCount: 900,
  trainSpeed: 1.0,
  showTrain: true,
  skyColor: 0x2b4a73,
  mountainColor: 0x8fa8c4,
};

// مولّد أرقام ثابت: نفس البذرة = نفس التوزيع كل مرة
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function pine(THREE, rand) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.18, 0.9, 6),
    new THREE.MeshStandardMaterial({ color: 0x5a3d26, roughness: 1 })
  );
  trunk.position.y = 0.45;
  g.add(trunk);
  const greens = [0x1e4d2e, 0x265c38, 0x1a4228];
  const mat = new THREE.MeshStandardMaterial({
    color: greens[Math.floor(rand() * greens.length)],
    roughness: 0.95,
    flatShading: true,
  });
  let y = 0.8;
  let r = 1.15;
  for (let i = 0; i < 3; i++) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r, 1.5, 8), mat);
    cone.position.y = y + 0.75;
    cone.castShadow = true;
    g.add(cone);
    // قبعة ثلج صغيرة على كل طبقة
    const cap = new THREE.Mesh(
      new THREE.ConeGeometry(r * 0.45, 0.55, 8),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, flatShading: true })
    );
    cap.position.y = y + 1.32;
    g.add(cap);
    y += 0.85;
    r *= 0.72;
  }
  return g;
}

function wagon(THREE, color) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(4.6, 1.7, 1.9),
    new THREE.MeshStandardMaterial({ color, roughness: 0.6 })
  );
  body.position.y = 1.45;
  body.castShadow = true;
  g.add(body);
  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(4.8, 0.22, 2.05),
    new THREE.MeshStandardMaterial({ color: 0xf4f7fa, roughness: 0.85 })
  );
  roof.position.y = 2.42;
  g.add(roof);
  const winMat = new THREE.MeshStandardMaterial({
    color: 0xffd98a, emissive: 0xffb84d, emissiveIntensity: 0.9,
  });
  for (let i = 0; i < 4; i++) {
    for (const side of [-0.96, 0.96]) {
      const w = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.04), winMat);
      w.position.set(-1.65 + i * 1.1, 1.62, side);
      g.add(w);
    }
  }
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.7 });
  for (const x of [-1.7, 1.7]) {
    for (const z of [-0.8, 0.8]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.18, 18), wheelMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(x, 0.42, z);
      g.add(wheel);
    }
  }
  return g;
}

function locomotive(THREE) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: PARAMS.trainColor, roughness: 0.45, metalness: 0.25 });
  const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 3.6, 20), mat);
  boiler.rotation.z = Math.PI / 2;
  boiler.position.set(0.9, 1.55, 0);
  boiler.castShadow = true;
  g.add(boiler);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.3, 2.0), mat);
  cab.position.set(-1.9, 1.75, 0);
  cab.castShadow = true;
  g.add(cab);
  const cabRoof = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 0.2, 2.25),
    new THREE.MeshStandardMaterial({ color: 0xf4f7fa, roughness: 0.85 })
  );
  cabRoof.position.set(-1.9, 3.0, 0);
  g.add(cabRoof);
  const winMat = new THREE.MeshStandardMaterial({
    color: 0xffd98a, emissive: 0xffb84d, emissiveIntensity: 1.0,
  });
  for (const side of [-1.01, 1.01]) {
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.04), winMat);
    w.position.set(-1.9, 2.25, side);
    g.add(w);
  }
  const chimney = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.34, 0.95, 14),
    new THREE.MeshStandardMaterial({ color: 0x2b2b2b, roughness: 0.6 })
  );
  chimney.position.set(2.35, 2.75, 0);
  g.add(chimney);
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 16, 12),
    new THREE.MeshStandardMaterial({ color: 0xc9a227, roughness: 0.35, metalness: 0.7 })
  );
  dome.position.set(1.2, 2.45, 0);
  g.add(dome);
  const plow = new THREE.Mesh(
    new THREE.ConeGeometry(1.05, 1.5, 4),
    new THREE.MeshStandardMaterial({ color: 0xb03a2e, roughness: 0.55, flatShading: true })
  );
  plow.rotation.z = -Math.PI / 2;
  plow.rotation.y = Math.PI / 4;
  plow.position.set(3.35, 0.75, 0);
  g.add(plow);
  const lamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xfff2c4, emissive: 0xffd97a, emissiveIntensity: 2.2 })
  );
  lamp.position.set(2.85, 1.85, 0);
  g.add(lamp);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x8e2323, roughness: 0.55 });
  const wheels = [];
  for (const [x, r] of [[-2.2, 0.62], [-0.9, 0.62], [0.7, 0.45], [2.1, 0.45]]) {
    for (const z of [-0.85, 0.85]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.16, 20), wheelMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(x, r, z);
      g.add(wheel);
      wheels.push(wheel);
    }
  }
  g.userData.wheels = wheels;
  g.userData.chimneyTop = new THREE.Vector3(2.35, 3.3, 0);
  return g;
}

export function createScene(THREE) {
  const rand = rng(20261231);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(PARAMS.skyColor);
  scene.fog = new THREE.Fog(PARAMS.skyColor, 70, 190);

  const sun = new THREE.DirectionalLight(0xfff1d6, 2.6);
  sun.position.set(35, 48, 25);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -60;
  sun.shadow.camera.right = 60;
  sun.shadow.camera.top = 60;
  sun.shadow.camera.bottom = -60;
  scene.add(sun);
  scene.add(new THREE.HemisphereLight(0xbcd6f5, 0xe8eef4, 0.85));

  const world = new THREE.Group();
  scene.add(world);

  // الأرض الثلجية
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(260, 160),
    new THREE.MeshStandardMaterial({ color: 0xeef3f8, roughness: 0.95 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  world.add(ground);

  // الجبال
  const mMat = new THREE.MeshStandardMaterial({
    color: PARAMS.mountainColor, roughness: 1, flatShading: true,
  });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, flatShading: true });
  for (let i = 0; i < 16; i++) {
    const h = 16 + rand() * 22;
    const r = 11 + rand() * 13;
    const x = -115 + i * 15 + rand() * 7;
    const z = -52 - rand() * 26;
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), mMat);
    m.position.set(x, h / 2 - 1, z);
    m.rotation.y = rand() * Math.PI;
    world.add(m);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.42, h * 0.42, 6), snowMat);
    cap.position.set(x, h - h * 0.21 - 1, z);
    cap.rotation.y = m.rotation.y;
    world.add(cap);
  }

  // الشجر
  for (let i = 0; i < PARAMS.treeCount; i++) {
    const t = pine(THREE, rand);
    let x = -85 + rand() * 170;
    let z = -34 + rand() * 58;
    if (Math.abs(z) < 4.5) z = z < 0 ? z - 5 : z + 5; // بعيد عن السكة
    const s = (0.9 + rand() * 1.5) * PARAMS.treeScale;
    t.scale.setScalar(s);
    t.position.set(x, 0, z);
    t.rotation.y = rand() * Math.PI * 2;
    world.add(t);
  }

  // السكة
  const railMat = new THREE.MeshStandardMaterial({ color: 0x6b4a33, roughness: 0.5, metalness: 0.6 });
  for (const z of [-0.75, 0.75]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(220, 0.14, 0.12), railMat);
    rail.position.set(0, 0.22, z);
    world.add(rail);
  }
  const tieMat = new THREE.MeshStandardMaterial({ color: 0x4a3421, roughness: 1 });
  const tieGeo = new THREE.BoxGeometry(0.5, 0.12, 2.3);
  const ties = new THREE.InstancedMesh(tieGeo, tieMat, 160);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 160; i++) {
    dummy.position.set(-108 + i * 1.36, 0.1, 0);
    dummy.updateMatrix();
    ties.setMatrixAt(i, dummy.matrix);
  }
  ties.receiveShadow = true;
  world.add(ties);

  // القطار
  const train = new THREE.Group();
  const loco = locomotive(THREE);
  train.add(loco);
  PARAMS.wagonColors.forEach((c, i) => {
    const w = wagon(THREE, c);
    w.position.x = -6.4 - i * 5.6;
    train.add(w);
  });
  train.visible = PARAMS.showTrain;
  scene.add(train);

  // بخار المدخنة: كرات شفافة تكبر وتصعد، دالة بالفريم
  const steam = [];
  const steamMat = new THREE.MeshStandardMaterial({
    color: 0xffffff, transparent: true, opacity: 0.35, roughness: 1,
  });
  for (let i = 0; i < 22; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 8), steamMat.clone());
    puff.visible = PARAMS.showTrain;
    scene.add(puff);
    steam.push(puff);
  }

  // الثلج النازل
  const snowGeo = new THREE.BufferGeometry();
  const snowBase = new Float32Array(PARAMS.snowCount * 3);
  for (let i = 0; i < PARAMS.snowCount; i++) {
    snowBase[i * 3] = -80 + rand() * 160;
    snowBase[i * 3 + 1] = rand() * 34;
    snowBase[i * 3 + 2] = -45 + rand() * 80;
  }
  snowGeo.setAttribute("position", new THREE.BufferAttribute(snowBase.slice(), 3));
  const snow = new THREE.Points(
    snowGeo,
    new THREE.PointsMaterial({ color: 0xffffff, size: 0.22, transparent: true, opacity: 0.9 })
  );
  world.add(snow);

  // وضع العزل: أرضية شبكية + شخص للمقياس (1.8م)
  const grid = new THREE.GridHelper(80, 80, 0x9aa4ae, 0xc7ced6);
  grid.position.y = 0.02;
  grid.visible = false;
  scene.add(grid);

  const person = new THREE.Group();
  const pMat = new THREE.MeshStandardMaterial({ color: 0xe07b2a, roughness: 0.8 });
  const legs = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.8, 0.22), pMat);
  legs.position.y = 0.4;
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.62, 0.26), pMat);
  torso.position.y = 1.11;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 12),
    new THREE.MeshStandardMaterial({ color: 0xe8b98d, roughness: 0.8 }));
  head.position.y = 1.61;
  person.add(legs, torso, head);
  person.position.set(6.5, 0, 3.2);
  person.visible = false;
  scene.add(person);

  function update(frame) {
    const t = frame / 239;
    const x = -34 + t * 68 * PARAMS.trainSpeed;
    train.position.x = x;
    const wheelAngle = -x / 0.62;
    for (const w of loco.userData.wheels) w.rotation.y = wheelAngle;

    // البخار: كل نفخة عمرها دورة ثابتة بالفريمات
    const top = loco.userData.chimneyTop;
    steam.forEach((puff, i) => {
      const age = ((frame * 1.6 + i * 7) % 46) / 46; // 0..1
      puff.position.set(
        x + top.x - age * 7,
        top.y + age * 5.2,
        top.z + Math.sin(i * 2.7 + age * 5) * age * 0.9
      );
      const s = 0.5 + age * 2.4;
      puff.scale.setScalar(s);
      puff.material.opacity = 0.38 * (1 - age);
    });

    // الثلج: نزول حتمي بالفريم
    const pos = snowGeo.attributes.position;
    for (let i = 0; i < PARAMS.snowCount; i++) {
      const fall = (snowBase[i * 3 + 1] - frame * 0.055) % 34;
      pos.array[i * 3 + 1] = fall < 0 ? fall + 34 : fall;
      pos.array[i * 3] = snowBase[i * 3] + Math.sin(frame * 0.02 + i) * 0.7;
    }
    pos.needsUpdate = true;
  }

  return { scene, world, train, grid, person, update };
}

// live-sync check 3
