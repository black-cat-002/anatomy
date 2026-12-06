import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const SYSTEMS = {
  skeleton: { label: '骨骼系統', color: '#e5d7bd', description: '支撐身體、保護內臟並與肌肉協同產生動作。' },
  muscular: { label: '肌肉系統', color: '#c66b61', description: '藉由肌肉收縮產生動作、維持姿勢並協助產熱。' },
  organs: { label: '內臟系統', color: '#d77b67', description: '包含胸腔與腹腔內負責循環、呼吸、消化等功能的器官。' },
  nervous: { label: '神經系統', color: '#e2bd63', description: '接收、整合與傳遞訊息，協調身體活動。' },
  circulatory: { label: '血液循環', color: '#b95d61', description: '心臟與血管網絡負責運送氧氣、養分及代謝產物。' },
  other: { label: '其他 / 未分類', color: '#8f9c94', description: '尚未映射至特定系統的模型物件，可在匯出前調整 Blender 分類規則。' }
};

const STRUCTURE_INFO = {
  skull: ['顱骨', 'Cranium', '由多塊骨骼組成，包覆並保護腦部。顱骨也提供臉部結構與肌肉附著點。', '頭部'],
  bones: ['骨骼', 'Bone', '骨組織構成人體支架，提供支撐、保護、肌肉附著與礦物質儲存功能。', '全身'],
  spine: ['脊柱', 'Vertebral column', '由頸椎、胸椎、腰椎、薦骨與尾骨構成，支撐軀幹並保護脊髓。', '軀幹'],
  ribs: ['肋骨', 'Ribs', '與胸骨及胸椎共同形成胸廓，保護心臟和肺臟，並參與呼吸運動。', '胸腔'],
  heart: ['心臟', 'Heart', '中空的肌肉性器官，藉由節律性收縮將血液送往肺循環與體循環。', '胸腔縱膈'],
  lungs: ['肺臟', 'Lungs', '成對的呼吸器官，肺泡周圍的微血管網是氧氣與二氧化碳交換的主要場所。', '胸腔'],
  liver: ['肝臟', 'Liver', '參與營養素代謝、膽汁生成、藥物代謝及多種血漿蛋白合成。', '右上腹'],
  stomach: ['胃', 'Stomach', '暫存並攪拌食物，透過胃酸與消化酵素啟動蛋白質消化。', '左上腹'],
  kidneys: ['腎臟', 'Kidneys', '過濾血液形成尿液，並參與體液、電解質、酸鹼平衡與血壓調節。', '後腹腔'],
  muscles: ['骨骼肌', 'Skeletal muscles', '骨骼肌透過肌腱連接骨骼，產生自主運動並協助維持姿勢。', '全身'],
  brain: ['腦', 'Brain', '中樞神經系統的重要部分，負責感覺處理、運動控制、認知與自主調節。', '顱腔'],
  nerves: ['神經結構', 'Nervous structures', '由神經元與支持細胞構成，負責在中樞與周邊之間傳遞訊息。', '全身'],
  aorta: ['主動脈', 'Aorta', '體循環中最大的動脈，將左心室輸出的含氧血送往身體各處。', '胸腹腔']
};

function mat(color, roughness = 0.66, metalness = 0.02) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

export function createAnatomyScene(container, callbacks = {}) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#f0f3ef');
  scene.fog = new THREE.Fog('#f0f3ef', 13, 28);

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(7.5, 3.1, 8.8);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.13;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.className = 'anatomy-canvas';
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.075;
  controls.target.set(0, 1.2, 0);
  controls.minDistance = 3.8;
  controls.maxDistance = 15;
  controls.maxPolarAngle = Math.PI * 0.88;
  controls.update();

  scene.add(new THREE.HemisphereLight('#ffffff', '#a7b3aa', 2.05));
  const key = new THREE.DirectionalLight('#ffffff', 2.7);
  key.position.set(5, 8, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(key);
  const rim = new THREE.DirectionalLight('#d2e6d3', 1.1);
  rim.position.set(-5, 4, -6);
  scene.add(rim);

  const floor = new THREE.Mesh(new THREE.CircleGeometry(6.7, 64), new THREE.MeshStandardMaterial({ color: '#e7ece7', roughness: 0.96 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.08;
  floor.receiveShadow = true;
  scene.add(floor);
  const grid = new THREE.GridHelper(12, 24, '#cbd4cd', '#dce3dd');
  grid.position.y = -0.065;
  grid.material.transparent = true;
  grid.material.opacity = 0.36;
  scene.add(grid);

  const systemGroups = {};
  Object.keys(SYSTEMS).forEach((id) => {
    const group = new THREE.Group();
    group.name = id;
    group.userData.system = id;
    systemGroups[id] = group;
    scene.add(group);
  });
  let importedRoot = null;
  let activeObject = null;
  const pickables = [];
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function addMesh(system, structureKey, name, geometry, material, position, scale, rotation = [0, 0, 0]) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name;
    mesh.position.set(...position);
    mesh.scale.set(...scale);
    mesh.rotation.set(...rotation);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData = { system, structureKey, label: name };
    systemGroups[system].add(mesh);
    pickables.push(mesh);
    return mesh;
  }

  function addSphere(system, keyName, label, position, scale, color, materialOptions = {}) {
    return addMesh(system, keyName, label, new THREE.SphereGeometry(1, 28, 20), mat(color, materialOptions.roughness ?? 0.66, materialOptions.metalness ?? 0.02), position, scale, materialOptions.rotation || [0, 0, 0]);
  }

  function addBone(system, keyName, label, start, end, radius = 0.075, color = '#e5d7bd') {
    const a = new THREE.Vector3(...start);
    const b = new THREE.Vector3(...end);
    const direction = new THREE.Vector3().subVectors(b, a);
    const length = direction.length();
    const geometry = new THREE.CylinderGeometry(radius * 0.82, radius, length, 12, 1, false);
    const mesh = addMesh(system, keyName, label, geometry, mat(color), [0, 0, 0], [1, 1, 1]);
    mesh.position.copy(a).add(b).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    const jointA = addSphere(system, keyName, `${label} — 近端`, start, [radius * 1.18, radius * 1.18, radius * 1.18], color);
    const jointB = addSphere(system, keyName, `${label} — 遠端`, end, [radius * 1.18, radius * 1.18, radius * 1.18], color);
    return [mesh, jointA, jointB];
  }

  function addTube(system, keyName, label, points, radius, color) {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    const geometry = new THREE.TubeGeometry(curve, Math.max(20, points.length * 5), radius, 8, false);
    return addMesh(system, keyName, label, geometry, mat(color, 0.46), [0, 0, 0], [1, 1, 1]);
  }

  function buildPreview() {
    // This mannequin is a UI/demo placeholder, not a clinically accurate anatomical model.
    const bone = '#e3d5bd';
    const boneHi = '#f0e5d3';
    const muscle = '#bc7169';
    const muscleDark = '#a85d5b';
    const organ = '#bd665f';
    const nerve = '#d5ad55';
    const vessel = '#a84d57';

    // Skeleton: skull, spinal column, rib cage, pelvis and long bones.
    addSphere('skeleton', 'skull', '顱骨', [0, 2.62, 0.02], [0.35, 0.43, 0.31], boneHi);
    addSphere('skeleton', 'skull', '下顎骨', [0, 2.34, 0.08], [0.26, 0.13, 0.25], bone, { rotation: [0.12, 0, 0] });
    addSphere('skeleton', 'skull', '眼眶示意', [-0.13, 2.66, 0.285], [0.075, 0.08, 0.035], '#9b9b86');
    addSphere('skeleton', 'skull', '眼眶示意', [0.13, 2.66, 0.285], [0.075, 0.08, 0.035], '#9b9b86');
    addBone('skeleton', 'spine', '頸椎', [0, 2.25, 0], [0, 1.86, 0], 0.075, bone);
    for (let i = 0; i < 7; i++) addSphere('skeleton', 'spine', `胸椎 T${i + 1}`, [0, 1.75 - i * 0.15, -0.015], [0.105, 0.075, 0.12], bone);
    for (let i = 0; i < 5; i++) addSphere('skeleton', 'spine', `腰椎 L${i + 1}`, [0, 0.72 - i * 0.135, -0.005], [0.13, 0.082, 0.13], bone);
    addSphere('skeleton', 'spine', '薦骨', [0, 0.08, -0.02], [0.22, 0.27, 0.12], bone);
    for (let i = 0; i < 6; i++) {
      const y = 1.68 - i * 0.17;
      const z = 0.015 + i * 0.006;
      const spread = 0.47 + i * 0.027;
      const ribPointsL = [[0, y, z], [-0.20, y + 0.06, 0.15], [-spread * 0.76, y - 0.02, 0.11], [-spread, y - 0.18, 0.0]];
      const ribPointsR = ribPointsL.map(([x, py, pz]) => [-x, py, pz]);
      addTube('skeleton', 'ribs', `左側肋骨 ${i + 1}`, ribPointsL, 0.027, boneHi);
      addTube('skeleton', 'ribs', `右側肋骨 ${i + 1}`, ribPointsR, 0.027, boneHi);
    }
    addBone('skeleton', 'ribs', '胸骨', [0, 1.78, 0.16], [0, 0.95, 0.17], 0.055, boneHi);
    addSphere('skeleton', 'ribs', '胸骨柄', [0, 1.79, 0.16], [0.12, 0.12, 0.07], boneHi);

    // Shoulder girdle and upper limbs.
    addBone('skeleton', 'bones', '右側鎖骨', [0, 1.87, 0.02], [0.43, 1.83, 0.02], 0.045, bone);
    addBone('skeleton', 'bones', '左側鎖骨', [0, 1.87, 0.02], [-0.43, 1.83, 0.02], 0.045, bone);
    for (const side of [-1, 1]) {
      const s = side;
      addSphere('skeleton', 'bones', '肩胛骨', [s * 0.48, 1.52, -0.12], [0.15, 0.31, 0.055], bone, { rotation: [0, 0, s * -0.22] });
      addBone('skeleton', 'bones', s < 0 ? '左肱骨' : '右肱骨', [s * 0.49, 1.76, 0], [s * 0.67, 1.12, 0.01], 0.07, boneHi);
      addBone('skeleton', 'bones', s < 0 ? '左橈骨' : '右橈骨', [s * 0.67, 1.12, 0.01], [s * 0.77, 0.48, 0.09], 0.043, bone);
      addBone('skeleton', 'bones', s < 0 ? '左尺骨' : '右尺骨', [s * 0.70, 1.11, -0.045], [s * 0.83, 0.47, -0.02], 0.038, bone);
      addSphere('skeleton', 'bones', '手骨示意', [s * 0.82, 0.32, 0.06], [0.10, 0.16, 0.055], bone);
    }
    addSphere('skeleton', 'bones', '骨盆', [0, 0.02, 0], [0.48, 0.31, 0.23], bone, { rotation: [0.05, 0, 0] });
    addSphere('skeleton', 'bones', '骨盆左側', [-0.31, -0.02, 0], [0.17, 0.29, 0.18], bone);
    addSphere('skeleton', 'bones', '骨盆右側', [0.31, -0.02, 0], [0.17, 0.29, 0.18], bone);
    addSphere('skeleton', 'bones', '恥骨聯合', [0, -0.12, 0.18], [0.13, 0.11, 0.06], boneHi);
    for (const side of [-1, 1]) {
      addBone('skeleton', 'bones', side < 0 ? '左股骨' : '右股骨', [side * 0.25, -0.14, 0], [side * 0.31, -1.06, 0.02], 0.085, boneHi);
      addSphere('skeleton', 'bones', '髕骨', [side * 0.31, -1.11, 0.12], [0.09, 0.13, 0.055], bone);
      addBone('skeleton', 'bones', side < 0 ? '左脛骨' : '右脛骨', [side * 0.31, -1.12, 0], [side * 0.32, -2.05, 0.03], 0.055, boneHi);
      addBone('skeleton', 'bones', side < 0 ? '左腓骨' : '右腓骨', [side * 0.39, -1.14, -0.015], [side * 0.37, -2.01, -0.015], 0.031, bone);
      addSphere('skeleton', 'bones', '足部骨骼示意', [side * 0.33, -2.16, 0.13], [0.17, 0.09, 0.28], bone);
    }

    // Simplified muscle masses, deliberately translucent enough to keep the silhouette legible.
    addSphere('muscular', 'muscles', '胸大肌', [0, 1.63, 0.25], [0.47, 0.31, 0.16], muscle, { rotation: [0, 0, 0] });
    addSphere('muscular', 'muscles', '腹直肌', [0, 1.02, 0.22], [0.25, 0.49, 0.12], muscleDark);
    addSphere('muscular', 'muscles', '腹外斜肌', [-0.30, 1.06, 0.09], [0.18, 0.39, 0.13], muscle, { rotation: [0, 0, -0.2] });
    addSphere('muscular', 'muscles', '腹外斜肌', [0.30, 1.06, 0.09], [0.18, 0.39, 0.13], muscle, { rotation: [0, 0, 0.2] });
    for (const side of [-1, 1]) {
      addSphere('muscular', 'muscles', '三角肌', [side * 0.51, 1.73, 0.015], [0.19, 0.23, 0.17], muscle);
      addSphere('muscular', 'muscles', '肱二頭肌', [side * 0.61, 1.42, 0.12], [0.105, 0.34, 0.12], muscle, { rotation: [0, 0, side * 0.12] });
      addSphere('muscular', 'muscles', '前臂屈肌群', [side * 0.73, 0.82, 0.055], [0.09, 0.32, 0.08], muscleDark);
      addSphere('muscular', 'muscles', '臀大肌', [side * 0.21, -0.06, -0.16], [0.25, 0.24, 0.13], muscleDark);
      addSphere('muscular', 'muscles', '股四頭肌', [side * 0.29, -0.64, 0.12], [0.15, 0.46, 0.12], muscle);
      addSphere('muscular', 'muscles', '腓腸肌', [side * 0.32, -1.61, -0.06], [0.10, 0.31, 0.11], muscleDark);
    }

    // Thoracic and abdominal organs.
    addSphere('organs', 'lungs', '右肺', [-0.25, 1.36, 0.05], [0.22, 0.44, 0.18], '#c9857d');
    addSphere('organs', 'lungs', '左肺', [0.25, 1.36, 0.05], [0.22, 0.44, 0.18], '#c9857d');
    addSphere('organs', 'heart', '心臟', [0.04, 1.30, 0.24], [0.17, 0.23, 0.15], '#b34850', { rotation: [0.08, 0, -0.25] });
    addSphere('organs', 'liver', '肝臟', [-0.23, 0.77, 0.11], [0.31, 0.19, 0.17], '#965044', { rotation: [0, 0, -0.08] });
    addSphere('organs', 'stomach', '胃', [0.20, 0.73, 0.11], [0.19, 0.26, 0.13], '#d69a79', { rotation: [0, 0, -0.3] });
    addSphere('organs', 'kidneys', '右腎', [-0.29, 0.32, -0.09], [0.12, 0.19, 0.10], '#9d5c58', { rotation: [0, 0, -0.18] });
    addSphere('organs', 'kidneys', '左腎', [0.29, 0.32, -0.09], [0.12, 0.19, 0.10], '#9d5c58', { rotation: [0, 0, 0.18] });

    // Brain and spinal cord / peripheral nerves.
    addSphere('nervous', 'brain', '大腦', [0, 2.68, -0.015], [0.27, 0.29, 0.22], '#d8b35e');
    addTube('nervous', 'nerves', '脊髓', [[0, 2.35, -0.05], [0, 1.95, -0.04], [0, 1.35, -0.045], [0, 0.75, -0.04], [0, 0.2, -0.03]], 0.025, nerve);
    for (let i = 0; i < 5; i++) {
      const y = 1.74 - i * 0.22;
      addTube('nervous', 'nerves', `神經分支 ${i + 1}`, [[0, y, -0.04], [-0.24, y - 0.10, -0.02], [-0.52, y - 0.16, 0.01]], 0.012, nerve);
      addTube('nervous', 'nerves', `神經分支 ${i + 1}`, [[0, y, -0.04], [0.24, y - 0.10, -0.02], [0.52, y - 0.16, 0.01]], 0.012, nerve);
    }

    // Major arterial path only, not a complete vascular map.
    addTube('circulatory', 'aorta', '主動脈', [[0.02, 1.37, 0.30], [0.02, 1.67, 0.20], [0.0, 1.84, 0.04], [0, 1.42, -0.13], [0, 0.9, -0.14], [0, 0.2, -0.1]], 0.035, vessel);
    addTube('circulatory', 'aorta', '頸動脈示意', [[0, 1.78, 0.06], [-0.12, 2.05, 0.02], [-0.12, 2.35, 0.05]], 0.016, vessel);
    addTube('circulatory', 'aorta', '頸動脈示意', [[0, 1.78, 0.06], [0.12, 2.05, 0.02], [0.12, 2.35, 0.05]], 0.016, vessel);
  }

  buildPreview();

  function setSelectedObject(object) {
    if (activeObject?.material?.emissive) activeObject.material.emissive.set('#000000');
    activeObject = object || null;
    if (activeObject?.material?.emissive) activeObject.material.emissive.set('#506b2e');
    const info = object?.userData?.structureKey ? STRUCTURE_INFO[object.userData.structureKey] : null;
    const label = object?.userData?.label || object?.name || '未選取結構';
    callbacks.onSelect?.({
      name: info?.[0] || label,
      latin: info?.[1] || 'Imported structure',
      description: info?.[2] || '此模型物件尚未建立解剖學文字資料。可在 anatomy-index.json 補上中文名稱、拉丁名稱與說明。',
      region: info?.[3] || '依模型資料',
      system: object?.userData?.system || object?.parent?.name || 'imported',
      objectName: object?.name || label
    });
  }

  let pointerDown = null;
  function handlePointerDown(event) { pointerDown = { x: event.clientX, y: event.clientY }; }
  function handlePointerUp(event) {
    if (event.button !== 0 || !pointerDown) return;
    const moved = Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y);
    pointerDown = null;
    if (moved > 8) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const visiblePickables = pickables.filter((item) => {
      for (let node = item; node; node = node.parent) if (!node.visible) return false;
      return true;
    });
    const hits = raycaster.intersectObjects(visiblePickables, true);
    if (hits.length) setSelectedObject(hits[0].object);
  }
  renderer.domElement.addEventListener('pointerdown', handlePointerDown);
  renderer.domElement.addEventListener('pointerup', handlePointerUp);

  function resize() {
    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  resize();

  let frame = 0;
  renderer.setAnimationLoop(() => {
    controls.update();
    renderer.render(scene, camera);
    frame++;
  });

  function setSystemVisibility(system, visible) {
    if (systemGroups[system]) systemGroups[system].visible = importedRoot ? false : visible;
    if (importedRoot) {
      importedRoot.traverse((object) => {
        if (object.userData.system === system || object.userData.collection === system) object.visible = visible;
      });
    }
  }

  function setView(view) {
    const target = controls.target.clone();
    const positions = {
      front: [0, 1.0, 9.4],
      back: [0, 1.0, -9.4],
      left: [-9.4, 1.0, 0],
      right: [9.4, 1.0, 0],
      top: [0, 9.5, 0.2]
    };
    const p = positions[view] || positions.front;
    camera.position.set(...p);
    controls.target.set(0, 0.55, 0);
    controls.update();
  }

  function resetView() {
    camera.position.set(7.5, 3.1, 8.8);
    controls.target.set(0, 1.2, 0);
    controls.update();
  }

  function focusStructure(searchText) {
    const query = searchText.toLocaleLowerCase();
    const match = pickables.find((object) => `${object.name} ${object.userData.structureKey || ''}`.toLocaleLowerCase().includes(query));
    if (!match) return false;
    const center = new THREE.Box3().setFromObject(match).getCenter(new THREE.Vector3());
    controls.target.copy(center);
    const direction = new THREE.Vector3().subVectors(camera.position, controls.target).normalize();
    camera.position.copy(center).add(direction.multiplyScalar(3.2));
    controls.update();
    setSelectedObject(match);
    return true;
  }

  function loadGlbFile(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.name.toLowerCase().endsWith('.glb')) {
        reject(new Error('請使用單一 .glb 檔案；含外部資源的 .gltf 請先轉成 GLB。'));
        return;
      }
      const url = URL.createObjectURL(file);
      const loader = new GLTFLoader();
      callbacks.onLoading?.(true, `正在載入 ${file.name}`);
      loader.load(url, (gltf) => {
        if (importedRoot) {
          scene.remove(importedRoot);
          importedRoot.traverse((obj) => {
            if (obj.geometry) obj.geometry.dispose();
            if (obj.material) (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach((m) => m.dispose());
          });
        } else {
          Object.values(systemGroups).forEach((group) => { group.visible = false; });
        }
        pickables.splice(0, pickables.length);
        importedRoot = new THREE.Group();
        importedRoot.name = 'Imported anatomy model';
        importedRoot.add(gltf.scene);
        const box = new THREE.Box3().setFromObject(importedRoot);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        importedRoot.position.sub(center);
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const scaleFactor = 4.1 / maxDim;
        importedRoot.scale.setScalar(scaleFactor);
        importedRoot.position.set(-center.x * scaleFactor, -box.min.y * scaleFactor, -center.z * scaleFactor);
        importedRoot.traverse((object) => {
          if (!object.isMesh) return;
          object.castShadow = true;
          object.receiveShadow = true;
          object.userData.label = object.name || 'Anatomical structure';
          object.userData.system = object.userData.system || 'other';
          if (object.material && !Array.isArray(object.material)) object.material = object.material.clone();
          pickables.push(object);
        });
        scene.add(importedRoot);
        URL.revokeObjectURL(url);
        controls.target.set(0, 1.4, 0);
        camera.position.set(6.7, 3.0, 7.8);
        controls.update();
        callbacks.onLoading?.(false, '模型已載入');
        resolve({ name: file.name, meshes: pickables.filter((p) => p.parent !== null).length });
      }, (progress) => {
        if (progress.total) callbacks.onProgress?.(Math.round((progress.loaded / progress.total) * 100));
      }, (error) => {
        URL.revokeObjectURL(url);
        callbacks.onLoading?.(false, '模型載入失敗');
        reject(error);
      });
    });
  }

  async function loadManifest() {
    const response = await fetch(`${import.meta.env.BASE_URL}models/manifest.json`, { cache: 'no-store' });
    if (!response.ok) return false;
    const manifest = await response.json();
    if (!Array.isArray(manifest.systems) || manifest.systems.length === 0) return false;
    callbacks.onLoading?.(true, '正在讀取解剖模型清單');
    try {
      pickables.splice(0, pickables.length);
      const loader = new GLTFLoader();
      const loaded = await Promise.all(manifest.systems.map(async (entry) => {
        const gltf = await loader.loadAsync(entry.path);
        const group = new THREE.Group();
        group.name = entry.name || entry.id;
        group.userData.system = entry.id;
        group.add(gltf.scene);
        group.traverse((object) => {
          if (!object.isMesh) return;
          object.userData.system = entry.id;
          object.userData.label = object.name || entry.name || entry.id;
          object.castShadow = true;
          object.receiveShadow = true;
          if (object.material && !Array.isArray(object.material)) object.material = object.material.clone();
          pickables.push(object);
        });
        return group;
      }));
      if (importedRoot) scene.remove(importedRoot);
      Object.values(systemGroups).forEach((group) => { group.visible = false; });
      importedRoot = new THREE.Group();
      importedRoot.name = 'Z-Anatomy imported atlas';
      loaded.forEach((group) => importedRoot.add(group));
      const bounds = new THREE.Box3().setFromObject(importedRoot);
      const size = bounds.getSize(new THREE.Vector3());
      const center = bounds.getCenter(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const scaleFactor = 4.1 / maxDim;
      importedRoot.scale.setScalar(scaleFactor);
      importedRoot.position.set(-center.x * scaleFactor, -bounds.min.y * scaleFactor, -center.z * scaleFactor);
      scene.add(importedRoot);
      controls.target.set(0, 1.4, 0);
      camera.position.set(6.7, 3.0, 7.8);
      controls.update();
      callbacks.onLoading?.(false, `已載入 ${loaded.length} 個解剖系統`);
      return true;
    } catch (error) {
      callbacks.onLoading?.(false, '模型清單載入失敗');
      throw error;
    }
  }

  function exportPng() {
    renderer.render(scene, camera);
    return renderer.domElement.toDataURL('image/png');
  }

  return {
    setSystemVisibility,
    setView,
    resetView,
    focusStructure,
    loadGlbFile,
    loadManifest,
    exportPng,
    dispose() {
      renderer.setAnimationLoop(null);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      resizeObserver.disconnect();
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) container.removeChild(renderer.domElement);
    }
  };
}

export { SYSTEMS };

