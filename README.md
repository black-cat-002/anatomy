# Anatomy Studio — 3D 解剖學工作室

一個以 Z-Anatomy 開放解剖模型為資料來源方向的跨平台 3D 人體解剖學學習介面。第一版包含響應式 3D 檢視器、系統圖層切換、結構清單搜尋、點選資訊卡、GLB 匯入、視角切換、截圖匯出與 PWA 安裝能力。

> **模型狀態說明**：專案內建的人形只是介面互動示意，並非醫學級解剖模型。請依下方步驟將官方 Z-Anatomy Blender 資料匯出為 GLB，再放入 `public/models/`，即可由 `manifest.json` 自動載入正式 3D 模型。模型尚未匯入時，畫面會顯示示意預覽。

## 1. 本機啟動

需求：Node.js 24 或更新版本（此專案使用 Capacitor 9；請使用目前受支援的 Node.js 版本）。

```bash
npm install
npm run dev
```

開啟終端機顯示的網址，通常是 `http://localhost:5173`。

正式打包：

```bash
npm run build
npm run preview
```

## 2. 匯入 Z-Anatomy 人體模型

1. 前往官方模型資料庫：<https://github.com/Z-Anatomy/Models-of-human-anatomy>。
2. 依官方說明將下載的 `Z-Anatomy.zip` 安裝為 Blender 的 **Application Template**：點 Blender 視窗左上角的 Blender 圖示，選擇 `Install Application Template`，再選取 `Z-Anatomy.zip`。
3. 安裝完成後選擇 `File → New → Z-Anatomy` 開啟官方場景。切換至 Scripting 工作區，開啟 `scripts/export_zanatomy_to_glb.py`，將腳本中的 `OUTPUT_DIR` 修改為本專案的絕對路徑 `.../anatomy-studio/public/models`，然後執行。
4. 腳本會依物件名稱與 Collection 名稱做初步分類，輸出 `skeleton.glb`、`muscular.glb`、`organs.glb`、`nervous.glb`、`circulatory.glb`、`other.glb`（實際以模型內容為準），並建立 `manifest.json`。
5. 重新整理網站，系統會自動讀取 `public/models/manifest.json`。如需要快速測試，也可按「匯入 GLB」手動匯入單一 `.glb` 檔案。

**分類需要人工檢查**：不同版本的 Blender 檔案可能有不同物件命名與 Collection 結構。請檢查匯出 log 和 `manifest.json`，必要時修改腳本 `SYSTEM_KEYWORDS`，特別是 `other.glb` 內的物件。

## 3. 手機與 iPad 安裝

### 網頁 / PWA

將網站部署到 HTTPS 網址後：

- iPhone / iPad：以 Safari 開啟網站 → 分享 →「加入主畫面」。
- Android：以 Chrome 開啟網站 → 瀏覽器選單 →「安裝應用程式」或「加到主畫面」。
- Windows / macOS：在支援的桌面瀏覽器網址列或選單選擇「安裝」。

PWA 與網站共用同一份程式碼，無須分別開發手機版。第一次載入仍需要網路取得模型；若要完整離線使用，請將 GLB 模型一併部署在同網域並完成首次快取。

## 4. 封裝成 Android / iOS App

本專案已附 Capacitor 設定。先建置網頁，再加入原生平台：

```bash
npm install
npm run build
npx cap add android
npx cap sync android
npx cap open android
```

Android APK / AAB 請在 Android Studio 依發布流程簽署與輸出。

iOS 需在 macOS 安裝 Xcode：

```bash
npm run build
npx cap add ios
npx cap sync ios
npx cap open ios
```

首次加入平台只需要執行一次 `npx cap add`。日後更新網頁程式或模型後，執行 `npm run app:sync` 再重新建置原生 App。

## 5. 主要功能

- Three.js 3D 場景：旋轉、縮放、方向視角與全螢幕。
- 系統顯示控制：骨骼、肌肉、內臟、神經、血液循環、其他未分類。
- 結構名稱搜尋與點選資訊卡。
- 支援單檔 `.glb` 匯入，亦可從 `manifest.json` 自動載入多個系統模型。
- 匯出目前 3D 視圖 PNG。
- PWA 安裝與服務工作者快取。

## 6. 部署（GitHub Pages 已加入自動流程）

Repository 的 `.github/workflows/deploy.yml` 已設定：每次推送到 `main` 後，GitHub Actions 會使用 Node.js 24 安裝相依套件、建置網站並部署到 GitHub Pages。第一次啟用時，請進入 Repository → **Settings → Pages**，將 **Build and deployment / Source** 設為 **GitHub Actions**；之後可在 **Actions** 頁面查看部署狀態。成功後網址通常為 `https://black-cat-002.github.io/anatomy/`。

一般靜態網站主機也可部署：Vite build 輸出目錄為 `dist/`。請記得一併部署 `public/models/` 下的 GLB 與 manifest。

## 7. 目前版本限制

- ZIP 僅包含應用程式原始碼和示意人體，不包含官方完整模型檔；請依上一節自行從官方來源匯出。
- Blender 腳本的系統分類是依物件與 Collection 名稱做初步關鍵字判斷，匯出後必須人工抽查 `manifest.json` 及各 GLB。
- 完整 Z-Anatomy 模型資料量較大，正式上線前建議做 Draco / Meshopt 壓縮、分系統延遲載入與低階手機效能測試。
- 目前尚未提供簽署完成的 APK / IPA，也未部署到公開網址；Capacitor 只提供原生封裝工程設定。

## 8. 授權與醫療用途

- 本專案原創應用程式程式碼：MIT License（見 `LICENSE`）。
- Z-Anatomy 模型與其衍生模型：依來源資料授權，主要為 CC BY-SA 4.0；使用或再散布衍生模型時，必須署名並以相同方式分享。
- 官方資料庫的授權文件也列出少數第三方模型採 CC BY-NC-SA 或 CC BY-NC。若要商用或上架付費服務，必須先逐項審核並排除不允許商業使用的模型素材。
- 本軟體是教育與自學工具，不提供診斷、治療、手術規劃或臨床決策用途。

詳細來源與署名文字請看 `ATTRIBUTION.md`。

