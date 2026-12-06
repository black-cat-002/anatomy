import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import OpenCC from 'opencc-js';
import { createAnatomyScene as createPreviewScene } from './anatomyScene.js';

const MODEL_REVISION = 'd82f3e04602b83cf9a0847fa7497d93a7827e1fe';
const MODEL_BASE = `https://cdn.jsdelivr.net/gh/undergravity/human-atlas@${MODEL_REVISION}/public/models`;
const RAW_MODEL_BASE = `https://raw.githubusercontent.com/undergravity/human-atlas/${MODEL_REVISION}/public/models`;
const toTraditional = OpenCC.Converter({ from: 'cn', to: 'twp' });

const SYSTEM_LIST = [
  { id: 'skeletal', label: '骨骼系統', en: 'Skeleton', color: '#e2d9ba', description: '骨骼提供身體支架、保護器官並提供肌肉附著點。' },
  { id: 'muscular', label: '肌肉系統', en: 'Muscles', color: '#a85b50', description: '骨骼肌透過肌腱牽引附著點以產生動作、穩定姿勢。' },
  { id: 'cardiac', label: '心臟', en: 'Heart', color: '#b96760', description: '心臟是推動肺循環與體循環的肌肉泵。' },
  { id: 'sensory', label: '感覺器官', en: 'Sensory organs', color: '#b0c8ce', description: '與視覺、聽覺及平衡等特殊感覺相關的構造。' },
  { id: 'arterial', label: '動脈系統', en: 'Arteries', color: '#c05245', description: '動脈將血液由心臟輸送至組織，肺循環中的動脈則通往肺部。' },
  { id: 'venous', label: '靜脈系統', en: 'Veins', color: '#527c9f', description: '靜脈將血液由組織回送心臟。' },
  { id: 'nervous', label: '神經系統', en: 'Nervous system', color: '#d8b565', description: '腦、脊髓與周邊神經負責訊息傳遞與整合。' },
  { id: 'respiratory', label: '呼吸系統', en: 'Respiratory', color: '#b98991', description: '氣道將空氣導入肺部，肺泡進行氣體交換。' },
  { id: 'digestive', label: '消化系統', en: 'Digestive', color: '#b8916b', description: '消化道處理食物、吸收營養與水分，附屬器官提供消化液。' },
  { id: 'urinary', label: '泌尿系統', en: 'Urinary', color: '#b47961', description: '腎臟過濾血液並調節體液、電解質與酸鹼平衡。' },
  { id: 'lymphatic', label: '淋巴系統', en: 'Lymphatic', color: '#879f7c', description: '淋巴管回收組織液，淋巴器官參與免疫反應。' },
  { id: 'endocrine', label: '內分泌系統', en: 'Endocrine', color: '#c5a09a', description: '內分泌器官分泌激素以調節代謝、生長及生殖等過程。' },
  { id: 'reproductive', label: '生殖系統', en: 'Reproductive', color: '#bda098', description: '此資料集呈現男性生殖系統參考構造。' },
  { id: 'integumentary', label: '皮膚與體表', en: 'Integumentary / surface', color: '#ba9b7d', description: '皮膚與體表屬大體解剖的重要外層；目前 BodyParts3D 參考模型僅有有限網格，尚不是完整全身皮膚外殼或經驗證的表面解剖模型。' },
  { id: 'connective', label: '結締組織', en: 'Connective tissue', color: '#aec3bb', description: '軟骨、韌帶及其他結締組織支持、連接與穩定構造。' },
];

export const SYSTEMS = Object.fromEntries(SYSTEM_LIST.map((s) => [s.id, {
  label: s.label, english: s.en, color: s.color, description: s.description
}]));

const PREVIEW_ALIAS = {
  skeletal: 'skeleton', muscular: 'muscular', cardiac: 'organs', sensory: 'nervous',
  arterial: 'circulatory', venous: 'circulatory', nervous: 'nervous',
  respiratory: 'organs', digestive: 'organs', urinary: 'organs',
  lymphatic: 'other', endocrine: 'other', reproductive: 'organs',
  integumentary: 'other', connective: 'other'
};

async function decodeModelResponse(response, expectedBytes, compressed) {
  if (!response.ok) throw new Error('3D 人體模型檔案無法下載，請稍後重試。');
  const payload = await response.arrayBuffer();
  const signature = new Uint8Array(payload, 0, Math.min(2, payload.byteLength));
  const isGzip = compressed && signature[0] === 0x1f && signature[1] === 0x8b;
  const buffer = isGzip
    ? await new Response(new Blob([payload]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
    : payload;
  if (buffer.byteLength !== expectedBytes) throw new Error('人體模型資料下載不完整，請重新整理頁面。');
  return buffer;
}

async function fetchWithFallback(primary, fallback, options = {}) {
  try {
    const first = await fetch(primary, options);
    if (first.ok) return first;
  } catch (error) {
    if (options.signal?.aborted) throw error;
  }
  const second = await fetch(fallback, options);
  if (!second.ok) throw new Error('無法連線至 BodyParts3D 模型資料來源。');
  return second;
}

function createDetailedScene(container, atlas, callbacks, initialVisibility) {
  return new Promise((resolve, reject) => {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#edf1ee');

    const camera = new THREE.PerspectiveCamera(34, 1, 0.005, 100);
    camera.position.set(1.4, 1.05, 3.6);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch (error) {
      reject(new Error('此瀏覽器無法啟動 WebGL 3D 檢視器，請使用支援 WebGL 的瀏覽器。'));
      return;
    }
    const isMobile = container.clientWidth < 768;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(Math.max(1, container.clientWidth), Math.max(1, container.clientHeight), false);
    renderer.setClearColor('#edf1ee');
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.domElement.className = 'anatomy-canvas';
    renderer.domElement.setAttribute('aria-label', '互動式 3D 人體解剖模型。拖曳旋轉、雙指縮放，點選結構以查看名稱。');
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.85, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.085;
    controls.minDistance = 0.07;
    controls.maxDistance = 10;
    controls.maxPolarAngle = Math.PI * 0.96;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const environment = pmrem.fromScene(room, 0.04);
    scene.environment = environment.texture;
    room.dispose();
    pmrem.dispose();

    scene.add(new THREE.HemisphereLight(0xffffff, 0xa7acb2, 1.05));
    const keyLight = new THREE.DirectionalLight(0xfffaf4, 2.25);
    keyLight.position.set(-2, 4, 3);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0xe9f0ff, 1.6);
    rimLight.position.set(2, 2, -3);
    scene.add(rimLight);

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(2.3, 96),
      new THREE.MeshStandardMaterial({ color: 0xe1e7e2, roughness: 1 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.025;
    floor.receiveShadow = true;
    scene.add(floor);

    const platform = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.45, 0.025, 96),
      new THREE.MeshStandardMaterial({ color: 0xf4f5f2, metalness: 0.08, roughness: 0.7 })
    );
    platform.position.y = -0.015;
    scene.add(platform);

    const partWidth = THREE.MathUtils.ceilPowerOfTwo(atlas.parts.length);
    const partState = new Float32Array(partWidth * 4);
    const partTexture = new THREE.DataTexture(partState, partWidth, 1, THREE.RGBAFormat, THREE.FloatType);
    partTexture.minFilter = THREE.NearestFilter;
    partTexture.magFilter = THREE.NearestFilter;
    partTexture.needsUpdate = true;

    const selectionState = new Uint8Array(partWidth * 4);
    const selectionTexture = new THREE.DataTexture(selectionState, partWidth, 1, THREE.RGBAFormat, THREE.UnsignedByteType);
    selectionTexture.minFilter = THREE.NearestFilter;
    selectionTexture.magFilter = THREE.NearestFilter;
    selectionTexture.needsUpdate = true;

    const partBounds = atlas.parts.map((part) => new THREE.Box3(
      new THREE.Vector3(...part.bounds[0]),
      new THREE.Vector3(...part.bounds[1])
    ));
    const centers = partBounds.map((box) => box.getCenter(new THREE.Vector3()));
    const pickers = new Array(atlas.parts.length);
    const geometries = [];
    const materials = [];
    const renderMeshes = [];
    const visibleSystems = new Set(initialVisibility);
    const individuallyHiddenPartIds = new Set();
    const conceptById = new Map(atlas.concepts.map((concept) => [concept.id, concept]));
    const partIndexById = new Map(atlas.parts.map((part, index) => [part.id, index]));
    let activePartIndices = [];
    let disposed = false;
    let frame = 0;
    const abort = new AbortController();
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const hitPoint = new THREE.Vector3();
    const testBounds = new THREE.Box3();

    const createPartMaterial = (systemId) => {
      const system = SYSTEMS[systemId];
      const material = new THREE.MeshStandardMaterial({
        color: system?.color || '#aebbb8',
        metalness: 0.07,
        roughness: 0.55,
        side: THREE.DoubleSide,
        transparent: systemId === 'integumentary',
        opacity: systemId === 'integumentary' ? 0.12 : 1,
        depthWrite: systemId !== 'integumentary'
      });
      material.onBeforeCompile = (shader) => {
        shader.uniforms.partState = { value: partTexture };
        shader.uniforms.selectionState = { value: selectionTexture };
        shader.uniforms.stateWidth = { value: partWidth };
        shader.vertexShader = `attribute float partIndex;
uniform sampler2D partState;
uniform sampler2D selectionState;
uniform float stateWidth;
varying float partVisible;
varying float partSelected;
` + shader.vertexShader;
        shader.vertexShader = shader.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
vec2 stateUv = vec2((partIndex + 0.5) / stateWidth, 0.5);
vec4 state = texture2D(partState, stateUv);
transformed += state.xyz;
partVisible = state.w;
partSelected = texture2D(selectionState, stateUv).r;`
        );
        shader.fragmentShader = `varying float partVisible;
varying float partSelected;
` + shader.fragmentShader;
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <clipping_planes_fragment>',
          '#include <clipping_planes_fragment>\nif (partVisible < 0.5) discard;'
        );
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <color_fragment>',
          '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.36, 0.78, 0.69), partSelected * 0.82);'
        );
      };
      material.customProgramCacheKey = () => `bodyparts3d-${systemId}`;
      materials.push(material);
      return material;
    };

    const materialBySystem = new Map(SYSTEM_LIST.map((system) => [system.id, createPartMaterial(system.id)]));

    const setVisibilityTexture = () => {
      atlas.parts.forEach((part, index) => {
        partState[index * 4] = 0;
        partState[index * 4 + 1] = 0;
        partState[index * 4 + 2] = 0;
        partState[index * 4 + 3] = visibleSystems.has(part.system) && !individuallyHiddenPartIds.has(part.id) ? 1 : 0;
      });
      partTexture.needsUpdate = true;
    };
    setVisibilityTexture();

    const setSelectionIndices = (indices) => {
      activePartIndices.forEach((index) => { selectionState[index * 4] = 0; });
      activePartIndices = [...new Set(indices)].filter((index) => Number.isInteger(index) && index >= 0 && index < atlas.parts.length);
      activePartIndices.forEach((index) => { selectionState[index * 4] = 255; });
      selectionTexture.needsUpdate = true;
    };

    const setSelected = (index, screenPosition = null) => {
      setSelectionIndices(index >= 0 ? [index] : []);
      if (index < 0) return;
      const part = atlas.parts[index];
      const concept = conceptById.get(part.conceptId);
      const zh = part.nameZh || concept?.nameZh || '';
      const displayName = zh ? toTraditional(zh) : part.name;
      callbacks.onSelect?.({
        name: displayName,
        latin: part.name,
        english: part.name,
        description: '這是 BodyParts3D 4.0 中可獨立選取的模型網格。這筆資料目前提供結構名稱與來源識別碼；位置、功能、肌肉起止點、神經支配與血液供應等解說，會待教科書交叉核對後補上。',
        region: '成年男性參考模型',
        system: part.system,
        objectName: part.name,
        modelId: part.id,
        conceptId: part.conceptId,
        selectionMode: 'part',
        modelPartCount: concept?.elements?.length || 1,
        screenPosition,
        reviewStatus: 'draft',
        sources: [],
        modelSource: 'BodyParts3D 4.0 · The Database Center for Life Science',
        modelLicense: 'CC BY 4.0',
        modelRevision: MODEL_REVISION
      });
    };

    let tapStart = null;
    const onPointerDown = (event) => { tapStart = { x: event.clientX, y: event.clientY }; };
    const onPointerUp = (event) => {
      if (!tapStart || event.button !== 0) return;
      const moved = Math.hypot(event.clientX - tapStart.x, event.clientY - tapStart.y);
      tapStart = null;
      if (moved > (event.pointerType === 'touch' ? 12 : 6)) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);

      let nearest = Infinity;
      let selectedIndex = -1;
      for (let i = 0; i < pickers.length; i += 1) {
        const mesh = pickers[i];
        if (!mesh || partState[i * 4 + 3] < 0.5) continue;
        testBounds.copy(partBounds[i]).translate(mesh.position);
        if (!raycaster.ray.intersectsBox(testBounds, hitPoint)) continue;
        const hit = raycaster.intersectObject(mesh, false)[0];
        if (hit && hit.distance < nearest) {
          nearest = hit.distance;
          selectedIndex = i;
        }
      }
      if (selectedIndex >= 0) setSelected(selectedIndex, { x: event.clientX - rect.left, y: event.clientY - rect.top });
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const resize = () => {
      const width = Math.max(container.clientWidth, 1);
      const height = Math.max(container.clientHeight, 1);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 768 ? 1.5 : 2));
      renderer.setSize(width, height, false);
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    resize();

    const setView = (view) => {
      const positions = {
        front: [0, 0.9, 3.8],
        back: [0, 0.9, -3.8],
        left: [-3.8, 0.9, 0],
        right: [3.8, 0.9, 0],
        top: [0, 4.1, 0.01]
      };
      camera.position.set(...(positions[view] || positions.front));
      controls.target.set(0, 0.85, 0);
      controls.update();
    };

    const resetView = () => {
      camera.position.set(1.4, 1.05, 3.6);
      controls.target.set(0, 0.85, 0);
      controls.update();
    };

    const focusStructure = (searchText) => {
      const term = String(searchText || '').trim().toLocaleLowerCase();
      if (!term) return false;
      const matching = [];
      for (let i = 0; i < atlas.parts.length; i += 1) {
        const part = atlas.parts[i];
        if (part.id.toLowerCase() === term || part.conceptId.toLowerCase() === term ||
            part.name.toLowerCase().includes(term) || (part.nameZh || '').toLowerCase().includes(term)) {
          matching.push(i);
        }
      }
      if (!matching.length) {
        const concept = atlas.concepts.find((item) => item.id.toLowerCase() === term ||
          item.name.toLowerCase().includes(term) || (item.nameZh || '').toLowerCase().includes(term));
        if (concept) concept.elements.forEach((id) => {
          const index = partIndexById.get(id);
          if (index !== undefined) matching.push(index);
        });
      }
      if (!matching.length) return false;
      const box = new THREE.Box3();
      matching.forEach((index) => box.union(partBounds[index]));
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      setSelectionIndices(matching);
      controls.target.copy(center);
      const distance = Math.max(0.42, Math.max(size.x, size.y, size.z) * 3.2);
      const direction = new THREE.Vector3().subVectors(camera.position, controls.target).normalize();
      camera.position.copy(center).add(direction.multiplyScalar(distance));
      controls.update();
      return true;
    };

    const exportPng = () => {
      renderer.render(scene, camera);
      return renderer.domElement.toDataURL('image/png');
    };

    const render = () => {
      if (disposed) return;
      frame = requestAnimationFrame(render);
      controls.update();
      renderer.render(scene, camera);
    };
    render();

    let loadedChunks = 0;
    const loadChunk = async (chunkIndex) => {
      const chunk = atlas.chunks[chunkIndex];
      const useGzip = Boolean(chunk.gzip) && typeof DecompressionStream !== 'undefined';
      const relativePath = (useGzip ? chunk.gzip : chunk.url).split('/').pop();
      const primaryUrl = `${MODEL_BASE}/${relativePath}`;
      const fallbackUrl = `${RAW_MODEL_BASE}/${relativePath}`;
      const response = await fetchWithFallback(primaryUrl, fallbackUrl, { signal: abort.signal, cache: 'force-cache' });
      const buffer = await decodeModelResponse(response, chunk.bytes, useGzip);
      if (disposed) return;

      const bySystem = new Map();
      atlas.parts.forEach((part, index) => {
        if (part.chunk !== chunkIndex) return;
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(buffer, part.positions, part.vertexCount * 3), 3));
        geometry.setAttribute('normal', new THREE.BufferAttribute(new Int16Array(buffer, part.normals, part.vertexCount * 3), 3, true));
        geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(buffer, part.indices, part.indexCount), 1));
        geometry.setAttribute('partIndex', new THREE.BufferAttribute(new Float32Array(part.vertexCount).fill(index), 1));
        geometry.boundingBox = partBounds[index].clone();
        geometry.computeBoundingSphere();
        const picker = new THREE.Mesh(geometry);
        picker.position.set(0, 0, 0);
        picker.updateMatrix();
        picker.matrixWorld.copy(picker.matrix);
        pickers[index] = picker;
        geometries.push(geometry);

        if (!bySystem.has(part.system)) bySystem.set(part.system, []);
        bySystem.get(part.system).push(geometry);
      });

      bySystem.forEach((list, systemId) => {
        const merged = mergeGeometries(list, false);
        if (!merged) throw new Error(`無法合併 ${systemId} 解剖系統的網格。`);
        geometries.push(merged);
        const mesh = new THREE.Mesh(merged, materialBySystem.get(systemId));
        mesh.frustumCulled = false;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        renderMeshes.push(mesh);
        scene.add(mesh);
      });

      loadedChunks += 1;
      callbacks.onProgress?.(Math.round((loadedChunks / atlas.chunks.length) * 100));
    };

    const runWorkers = async (indices, concurrency = 3) => {
      let cursor = 0;
      await Promise.all(Array.from({ length: Math.min(concurrency, indices.length) }, async () => {
        while (!disposed && cursor < indices.length) {
          const index = indices[cursor++];
          await loadChunk(index);
        }
      }));
    };

    (async () => {
      try {
        const prioritySet = new Set(atlas.parts.filter((part) => part.system === 'skeletal' || part.system === 'muscular').map((part) => part.chunk));
        const priority = [...prioritySet].sort((a, b) => a - b);
        const remaining = atlas.chunks.map((_, index) => index).filter((index) => !prioritySet.has(index));
        await runWorkers(priority, 3);
        if (disposed) return;
        callbacks.onLoading?.(true, '骨骼與肌肉模型已就緒，其餘系統正在背景載入');

        const getHiddenStructures = () => {
          const grouped = new Map();
          individuallyHiddenPartIds.forEach((partId) => {
            const index = partIndexById.get(partId);
            if (index === undefined) return;
            const part = atlas.parts[index];
            const concept = conceptById.get(part.conceptId);
            const key = part.conceptId || part.id;
            if (!grouped.has(key)) {
              grouped.set(key, {
                key,
                conceptId: part.conceptId || null,
                name: concept?.name || part.name,
                nameZh: toTraditional(concept?.nameZh || part.nameZh || concept?.name || part.name),
                system: part.system,
                partIds: []
              });
            }
            grouped.get(key).partIds.push(part.id);
          });
          return [...grouped.values()];
        };
        const notifyVisibilityChange = () => callbacks.onVisibilityChange?.(getHiddenStructures());

        const api = {
          setPartVisibility(partId, visible) {
            const index = partIndexById.get(partId);
            if (index === undefined) return false;
            if (visible) individuallyHiddenPartIds.delete(partId);
            else individuallyHiddenPartIds.add(partId);
            const part = atlas.parts[index];
            partState[index * 4 + 3] = visibleSystems.has(part.system) && !individuallyHiddenPartIds.has(partId) ? 1 : 0;
            partTexture.needsUpdate = true;
            if (!visible && activePartIndices.includes(index)) setSelected(-1);
            notifyVisibilityChange();
            return true;
          },
          setConceptVisibility(conceptId, visible) {
            const concept = conceptById.get(conceptId);
            if (!concept) return false;
            concept.elements.forEach((partId) => {
              const index = partIndexById.get(partId);
              if (index === undefined) return;
              if (visible) individuallyHiddenPartIds.delete(partId);
              else individuallyHiddenPartIds.add(partId);
              const part = atlas.parts[index];
              partState[index * 4 + 3] = visibleSystems.has(part.system) && !individuallyHiddenPartIds.has(partId) ? 1 : 0;
            });
            partTexture.needsUpdate = true;
            if (!visible && activePartIndices.some((index) => concept.elements.includes(atlas.parts[index]?.id))) setSelected(-1);
            notifyVisibilityChange();
            return true;
          },
          restoreAllHiddenParts() {
            individuallyHiddenPartIds.clear();
            atlas.parts.forEach((part, index) => {
              partState[index * 4 + 3] = visibleSystems.has(part.system) ? 1 : 0;
            });
            partTexture.needsUpdate = true;
            notifyVisibilityChange();
          },
          getHiddenStructures,
          setSystemVisibility(systemId, visible) {
            if (visible) visibleSystems.add(systemId); else visibleSystems.delete(systemId);
            atlas.parts.forEach((part, index) => {
              if (part.system === systemId) partState[index * 4 + 3] = visible && !individuallyHiddenPartIds.has(part.id) ? 1 : 0;
            });
            partTexture.needsUpdate = true;
            if (!visible && activePartIndices.some((index) => atlas.parts[index].system === systemId)) setSelected(-1);
          },
          setView,
          resetView,
          focusStructure,
          exportPng,
          clearSelection: () => setSelected(-1),
          getAtlas: () => atlas,
          dispose() {
            if (disposed) return;
            disposed = true;
            abort.abort();
            cancelAnimationFrame(frame);
            resizeObserver.disconnect();
            controls.dispose();
            renderer.domElement.removeEventListener('pointerdown', onPointerDown);
            renderer.domElement.removeEventListener('pointerup', onPointerUp);
            geometries.forEach((geometry) => geometry.dispose());
            materials.forEach((material) => material.dispose());
            scene.traverse((object) => {
              if (object.isMesh && !geometries.includes(object.geometry)) {
                object.geometry.dispose();
                const list = Array.isArray(object.material) ? object.material : [object.material];
                list.forEach((material) => material.dispose());
              }
            });
            environment.dispose();
            partTexture.dispose();
            selectionTexture.dispose();
            renderer.dispose();
            if (renderer.domElement.parentElement === container) container.removeChild(renderer.domElement);
          }
        };
        resolve(api);

        runWorkers(remaining, 3).then(() => {
          if (!disposed) callbacks.onLoading?.(false, `完整模型已載入：${atlas.parts.length.toLocaleString()} 個結構網格`);
        }).catch((error) => {
          if (!disposed) callbacks.onLoading?.(false, error?.message || '部分解剖系統載入失敗');
        });
      } catch (error) {
        if (!disposed) reject(error);
      }
    })();
  });
}

export function createAnatomyScene(container, callbacks = {}) {
  let preview = createPreviewScene(container, callbacks);
  let detailed = null;
  let disposed = false;
  let pendingLoad = null;
  const visibility = new Map(Object.keys(SYSTEMS).map((id) => [id, id === 'skeletal' || id === 'muscular']));
  const aliasToDetailed = (systemId) => systemId;
  const aliasToPreview = (systemId) => PREVIEW_ALIAS[systemId] || systemId;

  const api = {
    setSystemVisibility(system, visible) {
      visibility.set(system, visible);
      preview?.setSystemVisibility(aliasToPreview(system), visible);
      detailed?.setSystemVisibility(aliasToDetailed(system), visible);
    },
    setView(view) { preview?.setView(view); detailed?.setView(view); },
    resetView() { preview?.resetView(); detailed?.resetView(); },
    focusStructure(text) { return detailed?.focusStructure(text) ?? preview?.focusStructure(text) ?? false; },
    loadGlbFile(file) { return preview?.loadGlbFile(file) ?? Promise.reject(new Error('目前已載入完整 BodyParts3D 圖譜；自訂 GLB 匯入功能會在後續版本加入。')); },
    exportPng() { return detailed?.exportPng() ?? preview?.exportPng(); },
    async loadBodyParts3D() {
      if (pendingLoad) return pendingLoad;
      pendingLoad = (async () => {
        callbacks.onLoading?.(true, '正在載入 BodyParts3D 4.0 模型索引');
        const atlasResponse = await fetchWithFallback(`${MODEL_BASE}/atlas.json`, `${RAW_MODEL_BASE}/atlas.json`, { cache: 'force-cache' });
        const atlas = await atlasResponse.json();
        if (disposed) return null;
        const model = await createDetailedScene(container, atlas, callbacks, [...visibility.entries()].filter(([, value]) => value).map(([key]) => key));
        if (disposed) { model.dispose(); return null; }
        detailed = model;
        preview?.dispose();
        preview = null;
        callbacks.onLoading?.(true, '骨骼與肌肉模型已就緒，其餘系統正在背景載入');
        return atlas;
      })().catch((error) => {
        callbacks.onLoading?.(false, '完整模型載入失敗，保留示意模型');
        throw error;
      });
      return pendingLoad;
    },
    loadManifest() { return api.loadBodyParts3D(); },
    dispose() {
      disposed = true;
      detailed?.dispose();
      preview?.dispose();
      detailed = null;
      preview = null;
    }
  };
  return api;
}

export { SYSTEM_LIST };
