import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity, ArrowDownUp, BookOpen, Bookmark, Brain, Check, ChevronDown, CircleHelp,
  Crosshair, Download, Eye, EyeOff, FileUp, Heart, Layers, Maximize2, Menu,
  RotateCcw, Search, ShieldCheck, Smartphone, Sparkles, X
} from 'lucide-react';
import { createAnatomyScene, SYSTEMS } from './bodyparts3dEngine.js';
import { QUICK_STRUCTURES, REVIEW_STATUS_LABELS, CONTENT_SOURCES, translateBodyPartsTerm, normalizeAnatomySearch } from './anatomyContent.js';
import './content-provenance.css';

const INITIAL_LAYERS = Object.fromEntries(Object.keys(SYSTEMS).map((key) => [key, key === 'skeletal' || key === 'muscular']));



const SYSTEM_ICONS = {
  skeletal: Layers,
  muscular: Activity,
  cardiac: Heart,
  sensory: Eye,
  arterial: ArrowDownUp,
  venous: ArrowDownUp,
  nervous: Brain,
  respiratory: Activity,
  digestive: Heart,
  urinary: Activity,
  lymphatic: Layers,
  endocrine: Activity,
  reproductive: Heart,
  integumentary: Eye,
  connective: Layers
};

export default function App() {
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const stageRef = useRef(null);
  const fileInputRef = useRef(null);
  const searchInputRef = useRef(null);
  const [layers, setLayers] = useState(INITIAL_LAYERS);
  const [atlasIndex, setAtlasIndex] = useState(null);
  const [selected, setSelected] = useState({
    name: 'Human anatomy preview', nameZh: '人體模型預覽', english: 'Human anatomy preview', latin: '',
    description: '點選 3D 模型中的獨立結構網格，查看中英文名稱與資料來源。這是 BodyParts3D 4.0 的成年男性參考模型；詳細功能與臨床關聯仍待教科書交叉核對。',
    region: '全身', system: 'skeletal', reviewStatus: 'draft', sources: []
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
  const [hiddenStructures, setHiddenStructures] = useState([]);
  const [pickedLabel, setPickedLabel] = useState(null);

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
      onSelect: (item) => {
        setSelected(item);
        if (item.screenPosition) {
          setPickedLabel({
            name: item.name,
            nameZh: item.nameZh || '',
            english: item.english || item.name || '',
            latin: item.latin || '',
            x: item.screenPosition.x,
            y: item.screenPosition.y
          });
        }
      },
      onVisibilityChange: (items) => setHiddenStructures(items),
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
        const loaded = await sceneRef.current?.loadBodyParts3D();
        if (loaded && !cancelled) {
          setAtlasIndex({ parts: loaded.parts, concepts: loaded.concepts });
          setLayers(Object.fromEntries(Object.keys(SYSTEMS).map((key) => [key, key === 'skeletal' || key === 'muscular'])));
          setNotice('BodyParts3D 4.0：2,234 個模型網格 · 15 個系統');
        }
      } catch (error) {
        if (!cancelled) setNotice('完整 3D 模型暫時無法載入，保留預覽模型');
      }
    }, 120);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, []);

  const modelPartById = useMemo(() => new Map((atlasIndex?.parts || []).map((part) => [part.id, part])), [atlasIndex]);

  const filteredStructures = useMemo(() => {
    const terms = normalizeAnatomySearch(query.trim());
    if (!terms.length || !atlasIndex) {
      if (!terms.length) return QUICK_STRUCTURES;
      return QUICK_STRUCTURES.filter((item) => { const text = `${item.name} ${item.latin} ${item.english || ''} ${(item.synonyms || []).join(' ')} ${item.region}`.toLocaleLowerCase(); return terms.some((term) => text.includes(term)); });
    }
    return atlasIndex.concepts
      .filter((concept) => { const text = `${concept.name} ${concept.nameZh || ''} ${translateBodyPartsTerm(concept.nameZh || '')} ${concept.id}`.toLocaleLowerCase(); return terms.some((term) => text.includes(term)); })
      .slice(0, 100)
      .map((concept) => {
        const part = concept.elements.map((id) => modelPartById.get(id)).find(Boolean);
        const name = concept.name;
        return {
          key: concept.id,
          name,
          nameZh: translateBodyPartsTerm(concept.nameZh || ''),
          latin: '',
          english: concept.name,
          system: part?.system || 'connective',
          region: '全身解剖概念',
          conceptId: concept.id,
          selectionMode: 'concept',
          objectName: concept.name,
          description: `BodyParts3D 4.0 解剖概念，包含 ${concept.elements.length} 個獨立模型網格。功能與臨床解說待教科書交叉核對。`,
          reviewStatus: 'draft',
          modelSource: 'BodyParts3D 4.0',
          modelPartCount: concept.elements.length,
          modelLicense: 'CC BY 4.0'
        };
      });
  }, [query, atlasIndex, modelPartById]);

  const toggleLayer = (key) => setLayers((current) => ({ ...current, [key]: !current[key] }));

  const chooseStructure = useCallback((item) => {
    const system = SYSTEMS[item.system] ? item.system : 'connective';
    setSelected({ ...item, system, objectName: item.objectName || item.name });
    const target = item.conceptId || item.objectName || item.english || item.latin || item.name;
    sceneRef.current?.focusStructure(target);
  }, []);

  const selectedIsHidden = selected.selectionMode === 'concept'
    ? hiddenStructures.some((item) => item.conceptId === selected.conceptId)
    : selected.modelId
      ? hiddenStructures.some((item) => item.partIds.includes(selected.modelId))
      : false;

  const toggleSelectedVisibility = () => {
    const visible = selectedIsHidden;
    if (selected.selectionMode === 'concept' && selected.conceptId) {
      sceneRef.current?.setConceptVisibility(selected.conceptId, visible);
    } else if (selected.modelId) {
      sceneRef.current?.setPartVisibility(selected.modelId, visible);
    }
    setPickedLabel(null);
    setNotice(`${visible ? '已恢復顯示' : '已隱藏'}：${selected.name}`);
  };

  const restoreHiddenStructure = (item) => {
    item.partIds.forEach((partId) => sceneRef.current?.setPartVisibility(partId, true));
  };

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
          <div className="rail-bottom"><span className="avatar">AS</span><span className="rail-version">v0.4<br />BODY PARTS 3D</span></div>
        </aside>

        <aside className="anatomy-sidebar">
          <div className="sidebar-heading">
            <div><span className="eyebrow">ANATOMY LIBRARY</span><h2>{activeTab === 'atlas' ? '人體圖譜' : activeTab === 'saved' ? '我的收藏' : '學習筆記'}</h2></div>
            <span className="count-chip">{activeTab === 'atlas' ? '15' : activeTab === 'saved' ? (favorite ? '01' : '00') : '00'}</span>
          </div>
          {activeTab === 'atlas' ? (
            <>
              <div className="search-wrap"><Search size={16} /><input ref={searchInputRef} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search English / 中文 / Latin term" /><kbd>⌘ K</kbd></div>
              <div className="section-heading"><span>系統圖層</span><button onClick={() => setAllLayers(true)}>全部顯示</button></div>
              <div className="layer-list">
                {Object.entries(SYSTEMS).map(([key, value], index) => {
                  const Icon = SYSTEM_ICONS[key] || Layers;
                  return <button key={key} className={`layer-row ${layers[key] ? 'is-on' : ''}`} onClick={() => toggleLayer(key)}>
                    <span className="layer-icon" style={{ '--system-color': value.color }}><Icon size={16} /></span>
                    <span className="layer-copy"><strong>{value.label}</strong><small>{value.labelZh || 'Anatomy system'}</small></span>
                    <span className={`visibility-toggle ${layers[key] ? 'visible' : ''}`}>{layers[key] ? <Eye size={14} /> : <EyeOff size={14} />}</span>
                  </button>;
                })}
              </div>
              <div className="section-heading structure-heading"><span>常用結構</span><button onClick={() => setShowStructureList((v) => !v)}>{showStructureList ? '收合' : '展開'} <ChevronDown size={13} className={showStructureList ? 'rotate' : ''} /></button></div>
              {showStructureList && <div className="structure-list">
                {filteredStructures.length ? filteredStructures.map((item) => <button key={item.key} className={`structure-item ${selected.name === item.name ? 'selected' : ''}`} onClick={() => chooseStructure(item)}><span className="structure-dot" style={{ background: SYSTEMS[item.system]?.color || '#87938b' }} /><span><strong>{item.name}</strong><small>{[item.nameZh, item.latin].filter(Boolean).join(' · ') || item.english}</small></span><span className="structure-arrow">↗</span></button>) : <div className="no-results">沒有符合的結構</div>}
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
              <div className="toolbar-group"><span className="toolbar-label">VIEW</span><button onClick={() => sceneRef.current?.setView('front')} className="view-chip active">Anterior 前視</button><button onClick={() => sceneRef.current?.setView('back')} className="view-chip">Posterior 後視</button><button onClick={() => sceneRef.current?.setView('left')} className="view-chip">Left 左側</button><button onClick={() => sceneRef.current?.setView('top')} className="view-chip">Superior 上視</button></div>
              <div className="toolbar-group toolbar-right"><button className="tool-button" title="重設視角" onClick={() => sceneRef.current?.resetView()}><RotateCcw size={16} /></button><button className="tool-button" title="匯出畫面" onClick={exportPng}><Download size={16} /></button><button className="tool-button" title="全螢幕" onClick={fullscreen}><Maximize2 size={16} /></button></div>
            </div>
            <div className="viewer-canvas-wrap" ref={containerRef}>
              <div className="canvas-caption top-left"><span className="tiny-dot" /> LIVE 3D SCENE <span className="caption-divider">·</span> PERSPECTIVE</div>
              <div className="canvas-caption top-right">BODY SYSTEMS <span className="caption-value">{Object.values(layers).filter(Boolean).length} / 15</span></div>
              {loading && <div className="loading-overlay"><div className="loader-ring" /><strong>正在載入 3D 模型</strong><span>{progress}%</span><div className="progress-track"><i style={{ width: `${progress}%` }} /></div></div>}
              <div className="canvas-hint"><Crosshair size={13} /> 拖曳旋轉 <span>·</span> 滾輪縮放 <span>·</span> 點選結構</div>
              {pickedLabel && <div className="picked-structure-label" style={{
                left: `${Math.min(pickedLabel.x + 12, Math.max(8, (containerRef.current?.clientWidth || 320) - 190))}px`,
                top: `${Math.min(Math.max(38, pickedLabel.y - 14), Math.max(38, (containerRef.current?.clientHeight || 340) - 78))}px`
              }}>
                <strong>{pickedLabel.name}</strong>
                <small>{[pickedLabel.nameZh, pickedLabel.latin].filter(Boolean).join(' · ') || pickedLabel.english}</small>
              </div>}              <div className="orientation-cube"><div className="cube-face">前</div><small>ANTERIOR</small></div>
              <div className="scene-marker marker-one">01 <span>THORAX</span></div>
              <div className="scene-marker marker-two">02 <span>ABDOMEN</span></div>
            </div>
            <div className="viewer-footer"><div className="viewer-legend"><span><i className="legend-dot bone" />骨骼</span><span><i className="legend-dot muscle" />肌肉</span><span><i className="legend-dot organ" />器官</span><span><i className="legend-dot nerve" />神經</span></div><div className="viewer-footer-right"><span className="model-tag">BODY PARTS 3D · ADULT MALE</span><span>UNIT · METER</span></div></div>
          </section>
          <div className="stage-bottom-row"><div className="bottom-note"><Sparkles size={16} /><span><strong>學習提示</strong> 點擊 3D 結構可查看解剖名稱與功能說明；可同時開啟多個系統觀察空間關係。</span></div><a className="source-link" href="https://github.com/Z-Anatomy/Models-of-human-anatomy" target="_blank" rel="noreferrer">模型資料來源 <span>↗</span></a></div>
        </main>

        <aside className="inspector">
          <div className="inspector-top"><div><span className="eyebrow">INSPECTOR</span><h2>結構資訊</h2></div><button className={`icon-button bookmark-button ${favorite ? 'is-favorite' : ''}`} onClick={() => setFavorite((v) => !v)} title="收藏結構"><Bookmark size={17} fill={favorite ? 'currentColor' : 'none'} /></button></div>
          <div className="selected-kicker"><span className="selected-dot" style={{ background: SYSTEMS[selected.system]?.color || '#a9bdac' }} /> SELECTED STRUCTURE</div>
          <div className="selected-name"><h3>{selected.name}</h3><p>{[selected.nameZh, selected.latin].filter(Boolean).join(' · ') || selected.english || 'Traditional Chinese translation pending'}</p></div>
          <div className="anatomy-illustration"><div className="illustration-grid" /><div className="mini-body"><div className="mini-head" /><div className="mini-neck" /><div className="mini-torso" /><div className="mini-arm left" /><div className="mini-arm right" /><div className="mini-leg left" /><div className="mini-leg right" /><span className="mini-highlight" /></div><div className="illustration-label label-a">ANTERIOR</div><div className="illustration-label label-b">{selected.region || 'WHOLE BODY'}</div></div>
          <div className="info-block"><span className="info-label">解剖位置 <small>LOCATION</small></span><p>{selected.region || '依模型資料'}</p></div>
          <div className="info-block description-block"><span className="info-label">結構與功能 <small>OVERVIEW</small></span><p>{selected.description}</p></div>
          {(selected.modelId || selected.conceptId) && <div className="info-block visibility-block">
            <span className="info-label">單一構造顯示 <small>INDIVIDUAL VISIBILITY</small></span>
            <p>{selected.modelPartCount > 1 ? `此解剖概念由 ${selected.modelPartCount} 個模型網格組成；隱藏時會一起移除，方便觀察深層構造。` : '可單獨隱藏此構造，觀察其下方或後方的解剖層次。'}</p>
            <button className="detail-action" onClick={toggleSelectedVisibility}>
              {selectedIsHidden ? <><Eye size={14} /> 恢復顯示此構造</> : <><EyeOff size={14} /> 隱藏此構造</>}
            </button>
          </div>}
          {hiddenStructures.length > 0 && <div className="info-block visibility-block">
            <div className="hidden-structures-heading">
              <span className="info-label">已隱藏構造 <small>HIDDEN STRUCTURES · {hiddenStructures.length}</small></span>
              <button onClick={() => { sceneRef.current?.restoreAllHiddenParts(); setPickedLabel(null); }}>全部恢復</button>
            </div>
            <div className="hidden-structures-list">
              {hiddenStructures.map((item) => <div className="hidden-structure-row" key={item.key}>
                <span className="hidden-structure-copy"><strong>{item.name}</strong><small>{item.nameZh} · {item.partIds.length} meshes</small></span>
                <button onClick={() => restoreHiddenStructure(item)} title="恢復顯示" aria-label={`恢復顯示 ${item.nameZh}`}><Eye size={14} /></button>
              </div>)}
            </div>
          </div>}          <div className="inspector-divider" />
          <div className="detail-row"><span>System / 所屬系統</span><strong>{SYSTEMS[selected.system]?.label || 'Imported model'}{SYSTEMS[selected.system]?.labelZh ? ` · ${SYSTEMS[selected.system].labelZh}` : ''}</strong></div>
          <div className="detail-row"><span>資料狀態</span><strong className="pending-state">{REVIEW_STATUS_LABELS[selected.reviewStatus] || '待覆核'}</strong></div>
          {selected.modelId && <div className="info-block source-block"><span className="info-label">模型來源與識別 <small>MODEL PROVENANCE</small></span><p><strong>{selected.modelSource || 'BodyParts3D 4.0'}</strong><br />{selected.modelId}</p>{selected.conceptId && <p><strong>FMA Concept ID</strong><br />{selected.conceptId}</p>}<p><strong>模型資料授權</strong><br />{selected.modelLicense || 'CC BY 4.0'}</p><p><a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html" target="_blank" rel="noreferrer">查看資料集授權與署名規範 ↗</a></p><small className="source-caveat">模型結構名稱已載入；功能、位置及臨床內容尚未完成教科書交叉核對</small></div>}
          {selected.sources?.length > 0 && <div className="info-block source-block"><span className="info-label">參考依據 <small>REFERENCES</small></span>{selected.sources.map((source) => { const item = CONTENT_SOURCES.find((candidate) => candidate.id === source.sourceId); return <p key={`${source.sourceId}-${source.printedPages}`}><strong>{item?.shortTitle || source.sourceId}</strong><br />{source.chapterOrSection} · 印刷頁碼 {source.printedPages}</p>; })}<small className="source-caveat">單一教材初稿；待其他教材交叉核對</small></div>}
          <button className="detail-action" onClick={() => setNotice(`已選取：${selected.name}`)}>查看相關結構 <span>→</span></button>
          <div className="medical-note"><ShieldCheck size={15} /><span>本內容僅供解剖學教育與自學參考，不可用於醫療診斷或治療決策。</span></div>
        </aside>
      </div>

      <div className="mobile-bottom-nav"><button className={activeTab === 'atlas' ? 'active' : ''} onClick={() => setActiveTab('atlas')}><Layers size={18} />圖譜</button><button onClick={() => setMobileMenu((v) => !v)}><Menu size={18} />系統</button><button onClick={() => setActiveTab('saved')}><Bookmark size={18} />收藏</button><button onClick={openInstall}><Smartphone size={18} />安裝</button></div>
    </div>
  );
}

