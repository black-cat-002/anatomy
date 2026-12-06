# Anatomy Studio｜3D 解剖學工作室

Anatomy Studio 是以 React、Three.js 和 Capacitor 建立的跨平台 3D 人體解剖學學習介面，支援桌面瀏覽器、手機、iPad 和可安裝 PWA。

## 下載完整原始碼

此儲存庫以 `anatomy-studio-source.zip` 保存完整應用程式。下載後解壓縮，請參考 ZIP 內的 `README.md` 啟動專案、匯入 Z-Anatomy 模型及封裝原生 App。

## 快速啟動

需求：Node.js 24 或更新版本。

```bash
npm install
npm run dev
```

## 功能

- Three.js 互動式 3D 人體檢視器
- 骨骼、肌肉、內臟、神經及循環系統圖層
- 解剖結構搜尋、點選及資訊卡
- GLB 匯入、多系統 manifest 載入及 PNG 截圖
- PWA 安裝能力；可進一步封裝 Android / iOS

## 人體模型狀態

本版網站包含互動示意人體。完整 Z-Anatomy 人體模型尚未放入此 Repository；請依 ZIP 內說明下載官方 Blender Template，再使用 `scripts/export_zanatomy_to_glb.py` 匯出模型。匯出後應人工覆核系統分類與解剖結構標籤。

## GitHub Pages 部署

GitHub Actions 已設定自動建置與部署。第一次使用時，進入 **Settings → Pages**，將 Source 設為 **GitHub Actions**。推送到 `main` 後可在 **Actions** 頁面查看建置狀態。預期網址：<https://black-cat-002.github.io/anatomy/>.

若 Pages 尚未啟用或 GitHub Actions 尚未獲得 Pages 權限，請先完成 Repository Settings 的授權設定。

## 授權與署名

應用程式原創程式碼採 MIT License。Z-Anatomy 模型主要採 CC BY-SA 4.0，衍生模型須署名並以相同方式分享。上游資料庫亦包含採非商業授權的第三方素材，商業用途前必須逐項審核並排除不允許商用的素材。請閱讀 ZIP 內的 `ATTRIBUTION.md`。

本軟體供教育及自學使用，不適用於診斷、治療、手術規劃或臨床決策。
