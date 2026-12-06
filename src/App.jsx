import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity, ArrowDownUp, BookOpen, Bookmark, Brain, Check, ChevronDown, CircleHelp,
  Crosshair, Download, Eye, EyeOff, FileUp, Heart, Layers, Maximize2, Menu,
  RotateCcw, Search, ShieldCheck, Smartphone, Sparkles, X
} from 'lucide-react';
import { createAnatomyScene, SYSTEMS } from './anatomyScene.js';

const INITIAL_LAYERS = Object.fromEntries(Object.keys(SYSTEMS).map((key) => [key, key === 'skeleton']));

const QUICK_STRUCTURES = [
  { name: '顱骨', latin: 'Cranium', key: 'skull', system: 'skeleton', region: '頭部', description: '包覆並保護腦部，也提供臉部結構與肌肉附著點。' },
  { name: '脊柱', latin: 'Vertebral column', key: 'spine', system: 'skeleton', region: '軀幹', description: '支撐軀幹並保護脊髓，由頸椎、胸椎、腰椎、薦骨與尾骨構成。' },
  { name: '肋骨', latin: 'Ribs', key: 'ribs', system: 'skeleton', region: '胸腔', description: '與胸骨及胸椎共同形成胸廓，保護胸腔器官。' },
  { name: '骨骼肌', latin: 'Skeletal muscles', key: 'muscles', system: 'muscular', region: '全身', description: '透過肌腱連接骨骼，產生自主運動並協助維持姿勢。' },
  { name: '心臟', latin: 'Heart', key: 'heart', system: 'organs', region: '胸腔縱膈', description: '藉由節律性收縮將血液送往肺循環與體循環。' },
  { name: '肺臟', latin: 'Lungs', key: 'lungs', system: 'organs', region: '胸腔', description: '肺泡周圍的微血管網是氧氣與二氧化碳交換的主要場所。' },
  { name: '肝臟', latin: 'Liver', key: 'liver', system: 'organs', region: '右上腹', description: '參與營養素代謝、膽汁生成與多種血漿蛋白合成。' },
  { name: '胃', latin: 'Stomach', key: 'stomach', system: 'organs', region: '左上腹', description: '暫存並攪拌食物，透過胃酸與消化酵素啟動蛋白質消化。' },
  { name: '腎臟', latin: 'Kidneys', key: 'kidneys', system: 'organs', region: '後腹腔', description: '過濾血液形成尿液，並參與體液與電解質平衡。' },
  { name: '腦', latin: 'Brain', key: 'brain', system: 'nervous', region: '顱腔', description: '負責感覺處理、運動控制、認知與自主調節。' },
  { name: '主動脈', latin: 'Aorta', key: 'aorta', system: 'circulatory', region: '胸腹腔', description: '體循環中最大的動脈，將左心室輸出的含氧血送往身體各處。' }
];

const SYSTEM_ICONS = {
  skeleton: Layers,
  muscular: Activity,
  organs: Heart,
  nervous: Brain,
  circulatory: ArrowDownUp,
  other: Layers
};

export default function App() {
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const stageRef = useRef(null);
  const fileInputRef = useRef(null);
  const searchInputRef = useRef(null);
  const [layers, setLayers] = useState(INITIAL_LAYERS);
  const [selected, setSelected] = useState({
    name: '人體模型預覽', latin: 'Human anatomy preview',
    description: '點選 3D 模型中的結構，查看名稱、位置與功能。這個內建人形為介面展示用的簡化示意；匯入 Z-Anatomy GLB 後即可操作正式模型。',
    region: '全身', system: 'skeleton'
  });
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState('atlas');
  const [showStructureList, setShowStructureList] = useState(true);
  const [notice, setNotice] = useState('互動預覽已就緒');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [installReady, setInstallReady] = useState(false);
  const [favorite, setFavorite] = useState(false);

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const onReady = () => setInstallReady(true);
    window.addEventListener('anatomy-install-ready', onReady);
    return () => window.removeEventListener('anatomy-install-ready', onReady);
  }, []);

  useEffect(() => {
    if (!containerRef.current) return undefined;
    sceneRef.current = createAnatomyScene(containerRef.current, {
      onSelect: (item) => setSelected(item),
      onLoading: (value, message) => { setLoading(value); setNotice(message); if (!value) setProgress(100); },
      onProgress: (value) => setProgress(value)
    });
    return () => {
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    Object.entries(layers).forEach(([key, visible]) => sceneRef.current?.setSystemVisibility(key, visible));
  }, [layers]);

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const loaded = await sceneRef.current?.loadManifest();
        if (loaded && !cancelled) {
          setLayers(Object.fromEntries(Object.keys(SYSTEMS).map((key) => [key, true])));
          setNotice('已載入 public/models 的解剖模型');
        }
      } catch (error) {
        if (!cancelled) setNotice('使用內建預覽；模型清單尚未完成');
      }
    }, 100);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, []);

  const filteredStructures = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    if (!term) return QUICK_STRUCTURES;
    return QUICK_STRUCTURES.filter((item) => `${item.name} ${item.latin} ${item.region}`.toLocaleLowerCase().includes(term));
  }, [query]);

  const toggleLayer = (key) => setLayers((current) => ({ ...current, [key]: !current[key] }));

  const chooseStructure = useCallback((item) => {
    setSelected({ ...item, system: SYSTEMS[item.system] ? item.system : 'imported', objectName: item.name });
    if (!sceneRef.current?.focusStructure(item.name)) sceneRef.current?.focusStructure(item.latin || item.name);
  }, []);

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      await sceneRef.current?.loadGlbFile(file);
      setNotice(`已載入模型：${file.name}`);
      setLayers(Object.fromEntries(Object.keys(SYSTEMS).map((key) => [key, true])));
    } catch (error) {
      setNotice(error?.message || '模型載入失敗');
      window.alert(error?.message || '模型載入失敗');
    } finally {
      event.target.value = '';
    }
  };

  const exportPng = () => {
    const dataUrl = sceneRef.current?.exportPng();
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `anatomy-studio-${new Date().toISOString().slice(0, 10)}.png`;
    link.click();
    setNotice('已匯出 3D 視圖截圖');
  };

  const openInstall = () => {
    if (installReady) window.dispatchEvent(new Event('anatomy-install'));
    else window.alert('可使用瀏覽器選單中的「安裝 Anatomy Studio」或「加入主畫面」。iPhone/iPad 請在 Safari 的分享選單選擇「加入主畫面」。');
  };

  const fullscreen = () => {
    if (!document.fullscreenElement) stageRef.current?.requestFullscreen?.();
    else document.exitFullscreen?.();
  };

  const setAllLayers = (visible) => setLayers(Object.fromEntries(Object.keys(SYSTEMS).map((key) => [key, visible])));

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-lockup">
          <div className="brand-mark"><Activity size={20} strokeWidth={2.3} /></div>
          <div className="brand-copy"><strong>ANATOMY<span>STUDIO</span></strong><small>3D HUMAN ATLAS · 學習工作室</small></div>
        </div>
        <div className="topbar-center">
          <div className="breadcrumb"><span>工作區</span><span className="crumb-slash">/</span><strong>人體解剖圖譜</strong></div>
          <div className="live-pill"><span className="live-dot" /> INTERACTIVE ATLAS</div>
        </div>
        <div className="topbar-actions">
          <button className="icon-button help-button" title="使用說明" onClick={() => window.alert('滑鼠拖曳／手指滑動可旋轉，滾輪或雙指可縮放，點選模型可查看結構資訊。可用左側系統開關顯示不同解剖層。') }><CircleHelp size={18} /></button>
          <button className="install-button" onClick={openInstall}><Download size={15} /> <span>安裝 App</span></button>
          <button className="mobile-menu-button" onClick={() => setMobileMenu((v) => !v)} aria-label="開啟選單"><Menu size={21} /></button>
        </div>
      </header>

      <div className={`workspace ${mobileMenu ? 'mobile-menu-open' : ''}`}>
        <aside className="left-rail">
          <div className="rail-label">LIBRARY</div>
          <button className={`rail-item ${activeTab === 'atlas' ? 'active' : ''}`} onClick={() => setActiveTab('atlas')}><Layers size={18} /><span>解剖圖譜</span></button>
          <button className={`rail-item ${activeTab === 'saved' ? 'active' : ''}`} onClick={() => setActiveTab('saved')}><Bookmark size={18} /><span>我的收藏</span></button>
          <button className={`rail-item ${activeTab === 'study' ? 'active' : ''}`} onClick={() => setActiveTab('study')}><BookOpen size={18} /><span>學習筆記</span></button>
          <div className="rail-spacer" />
          <div className="rail-bottom"><span className="avatar">AS</span><span className="rail-version">v0.1<br />PREVIEW</span></div>
        </aside>

        <aside className="anatomy-sidebar">
          <div className="sidebar-heading">
            <div><span className="eyebrow">ANATOMY LIBRARY</span><h2>{activeTab === 'atlas' ? '人體圖譜' : activeTab === 'saved' ? '我的收藏' : '學習筆記'}</h2></div>
            <span className="count-chip">{activeTab === 'atlas' ? '06' : activeTab === 'saved' ? (favorite ? '01' : '00') : '00'}</span>
          </div>
          {activeTab === 'atlas' ? (
            <>
              <div className="search-wrap"><Search size={16} /><input ref={searchInputRef} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="搜尋結構 / Search anatomy" /><kbd>⌘ K</kbd></div>
              <div className="section-heading"><span>系統圖層</span><button onClick={() => setAllLayers(true)}>全部顯示</button></div>
              <div className="layer-list">
                {Object.entries(SYSTEMS).map(([key, value], index) => {
                  const Icon = SYSTEM_ICONS[key];
                  return <button key={key} className={`layer-row ${layers[key] ? 'is-on' : ''}`} onClick={() => toggleLayer(key)}>
                    <span className="layer-icon" style={{ '--system-color': value.color }}><Icon size={16} /></span>
                    <span className="layer-copy"><strong>{value.label}</strong><small>{['SKELETAL', 'MUSCULAR', 'ORGANS', 'NERVOUS', 'VASCULAR', 'UNMAPPED'][index]}</small></span>
                    <span className={`visibility-toggle ${layers[key] ? 'visible' : ''}`}>{layers[key] ? <Eye size={14} /> : <EyeOff size={14} />}</span>
                  </button>;
                })}
              </div>
              <div className="section-heading structure-heading"><span>常用結構</span><button onClick={() => setShowStructureList((v) => !v)}>{showStructureList ? '收合' : '展開'} <ChevronDown size={13} className={showStructureList ? 'rotate' : ''} /></button></div>
              {showStructureList && <div className="structure-list">
                {filteredStructures.length ? filteredStructures.map((item) => <button key={item.key} className={`structure-item ${selected.name === item.name ? 'selected' : ''}`} onClick={() => chooseStructure(item)}><span className="structure-dot" style={{ background: SYSTEMS[item.system]?.color || '#87938b' }} /><span><strong>{item.name}</strong><small>{item.latin}</small></span><span className="structure-arrow">↗</span></button>) : <div className="no-results">沒有符合的結構</div>}
              </div>}
              <div className="sidebar-footer"><ShieldCheck size={15} /><span>教育用途 · 非臨床診斷工具</span></div>
            </>
          ) : activeTab === 'saved' ? (
            <div className="empty-panel"><Bookmark size={24} /><strong>{favorite ? selected.name : '尚無收藏'}</strong><p>{favorite ? '目前已收藏的解剖結構。' : '在結構資訊卡按下書籤圖示，即可收藏常用結構。'}</p></div>
          ) : (
            <div className="empty-panel"><BookOpen size={24} /><strong>學習筆記</strong><p>筆記與課程模組將在下一階段加入。你可以先使用結構圖譜與 GLB 模型檢視器。</p></div>
          )}
        </aside>

        <main className="main-stage" ref={stageRef}>
          <div className="stage-heading">
            <div className="stage-title"><span className="eyebrow">3D EXPLORER <span className="divider-dot">/</span> HUMAN ANATOMY</span><h1>人體解剖 <span>探索空間</span></h1><p>旋轉、縮放、拆解系統圖層，從不同角度理解人體構造。</p></div>
            <div className="stage-heading-actions"><div className="model-status"><span className="status-dot" /> {notice}</div><button className="outline-button" onClick={() => fileInputRef.current?.click()}><FileUp size={15} /> 匯入 GLB</button><input ref={fileInputRef} type="file" accept=".glb" hidden onChange={handleFileChange} /></div>
          </div>

          <section className="viewer-card">
            <div className="viewer-toolbar">
              <div className="toolbar-group"><span className="toolbar-label">VIEW</span><button onClick={() => sceneRef.current?.setView('front')} className="view-chip active">前視</button><button onClick={() => sceneRef.current?.setView('back')} className="view-chip">後視</button><button onClick={() => sceneRef.current?.setView('left')} className="view-chip">側視</button><button onClick={() => sceneRef.current?.setView('top')} className="view-chip">上視</button></div>
              <div className="toolbar-group toolbar-right"><button className="tool-button" title="重設視角" onClick={() => sceneRef.current?.resetView()}><RotateCcw size={16} /></button><button className="tool-button" title="匯出畫面" onClick={exportPng}><Download size={16} /></button><button className="tool-button" title="全螢幕" onClick={fullscreen}><Maximize2 size={16} /></button></div>
            </div>
            <div className="viewer-canvas-wrap" ref={containerRef}>
              <div className="canvas-caption top-left"><span className="tiny-dot" /> LIVE 3D SCENE <span className="caption-divider">·</span> PERSPECTIVE</div>
              <div className="canvas-caption top-right">BODY SYSTEMS <span className="caption-value">{Object.values(layers).filter(Boolean).length} / 06</span></div>
              {loading && <div className="loading-overlay"><div className="loader-ring" /><strong>正在載入 3D 模型</strong><span>{progress}%</span><div className="progress-track"><i style={{ width: `${progress}%` }} /></div></div>}
              <div className="canvas-hint"><Crosshair size={13} /> 拖曳旋轉 <span>·</span> 滾輪縮放 <span>·</span> 點選結構</div>
              <div className="orientation-cube"><div className="cube-face">前</div><small>ANTERIOR</small></div>
              <div className="scene-marker marker-one">01 <span>THORAX</span></div>
              <div className="scene-marker marker-two">02 <span>ABDOMEN</span></div>
            </div>
            <div className="viewer-footer"><div className="viewer-legend"><span><i className="legend-dot bone" />骨骼</span><span><i className="legend-dot muscle" />肌肉</span><span><i className="legend-dot organ" />器官</span><span><i className="legend-dot nerve" />神經</span></div><div className="viewer-footer-right"><span className="model-tag">DEMO MODEL</span><span>UNIT · METER</span></div></div>
          </section>
          <div className="stage-bottom-row"><div className="bottom-note"><Sparkles size={16} /><span><strong>學習提示</strong> 點擊 3D 結構可查看解剖名稱與功能說明；可同時開啟多個系統觀察空間關係。</span></div><a className="source-link" href="https://github.com/Z-Anatomy/Models-of-human-anatomy" target="_blank" rel="noreferrer">模型資料來源 <span>↗</span></a></div>
        </main>

        <aside className="inspector">
          <div className="inspector-top"><div><span className="eyebrow">INSPECTOR</span><h2>結構資訊</h2></div><button className={`icon-button bookmark-button ${favorite ? 'is-favorite' : ''}`} onClick={() => setFavorite((v) => !v)} title="收藏結構"><Bookmark size={17} fill={favorite ? 'currentColor' : 'none'} /></button></div>
          <div className="selected-kicker"><span className="selected-dot" style={{ background: SYSTEMS[selected.system]?.color || '#a9bdac' }} /> SELECTED STRUCTURE</div>
          <div className="selected-name"><h3>{selected.name}</h3><p>{selected.latin}</p></div>
          <div className="anatomy-illustration"><div className="illustration-grid" /><div className="mini-body"><div className="mini-head" /><div className="mini-neck" /><div className="mini-torso" /><div className="mini-arm left" /><div className="mini-arm right" /><div className="mini-leg left" /><div className="mini-leg right" /><span className="mini-highlight" /></div><div className="illustration-label label-a">ANTERIOR</div><div className="illustration-label label-b">{selected.region || 'WHOLE BODY'}</div></div>
          <div className="info-block"><span className="info-label">解剖位置 <small>LOCATION</small></span><p>{selected.region || '依模型資料'}</p></div>
          <div className="info-block description-block"><span className="info-label">結構與功能 <small>OVERVIEW</small></span><p>{selected.description}</p></div>
          <div className="inspector-divider" />
          <div className="detail-row"><span>所屬系統</span><strong>{SYSTEMS[selected.system]?.label || '匯入模型'}</strong></div>
          <div className="detail-row"><span>資料狀態</span><strong className="verified-state"><Check size={13} /> 教學摘要</strong></div>
          <button className="detail-action" onClick={() => setNotice(`已選取：${selected.name}`)}>查看相關結構 <span>→</span></button>
          <div className="medical-note"><ShieldCheck size={15} /><span>本內容僅供解剖學教育與自學參考，不可用於醫療診斷或治療決策。</span></div>
        </aside>
      </div>

      <div className="mobile-bottom-nav"><button className={activeTab === 'atlas' ? 'active' : ''} onClick={() => setActiveTab('atlas')}><Layers size={18} />圖譜</button><button onClick={() => setMobileMenu((v) => !v)}><Menu size={18} />系統</button><button onClick={() => setActiveTab('saved')}><Bookmark size={18} />收藏</button><button onClick={openInstall}><Smartphone size={18} />安裝</button></div>
    </div>
  );
}

