# Anatomy Studio｜3D 解剖學工作室

以 React、Three.js 與 Capacitor 建立的跨平台 3D 人體解剖學學習平台，支援桌面瀏覽器、手機、iPad、PWA 與原生 App 封裝。

## 快速啟動

需求：Node.js 24 或更新版本。

```bash
npm install
npm run dev
```

## Z-Anatomy 人體模型

目前網站內建的是介面示意人體，不是醫學級完整模型。官方 Blender 模型需依 `scripts/export_zanatomy_to_glb.py` 匯出 GLB，放入 `public/models/`，並檢查 `manifest.json` 及各系統分類。詳見 `ATTRIBUTION.md`。

## 教科書知識與內容品質

目前已收到第一本教材：Rohen、Yokochi、Lütjen-Drecoll《Anatomy: A Photographic Atlas》第 8 版（2016）。其區域/層次解剖與 MRI/CT 切面索引已加入 `data/source-registry.json`，初始結構資料記錄在 `data/anatomy-entries.json`。每筆內容均標為 `single-source-provisional`，待另外兩本教材到齊後逐欄比對。

拉丁術語以 FIPAT TA2（IFAA 於 2020 年核准）為正式基準；TAH 線上修訂只作暫定更新觀察。內容欄位規格見 `data/anatomy-content.schema.json`，版權與審查規範見 `docs/CONTENT-GOVERNANCE.md`。

**版權處理：** Rohen 書籍標示 All rights reserved。本站只使用獨立撰寫的解剖學事實摘要與章節頁碼參照；不得把該 PDF、照片、圖表或長段文字放進網站、App 或 GitHub。使用任何原書素材須先取得書面授權。上傳掃描檔附有第三方 torrent 來源註記，其授權來源尚未確認，因此不會公開散布。

## 手機與 iPad

部署 HTTPS 後可用 Safari / Chrome 加入主畫面，以 PWA 方式使用。Android 原生 App 可使用 Android Studio；iOS 原生 App 需 macOS 與 Xcode。

## GitHub Pages

推送到 `main` 後 GitHub Actions 會自動建置與部署。預期網址：

<https://black-cat-002.github.io/anatomy/>

## 重要限制

此專案供解剖學教育與自學，不提供診斷、治療、手術規劃或臨床決策用途。正式內容仍需其他教材交叉核對與合格解剖學專業人員覆核。
