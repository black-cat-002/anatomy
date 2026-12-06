# Anatomy Studio｜3D 解剖學工作室

以 React、Three.js 與 Capacitor 建立的跨平台 3D 人體解剖學學習平台，支援桌面瀏覽器、手機、iPad、PWA 與原生 App 封裝。

## 快速啟動

需求：Node.js 24 或更新版本。

```bash
npm install
npm run dev
```

正式建置：

```bash
npm run build
npm run preview
```

## 第一版功能

- 互動式 3D 人體預覽：旋轉、縮放、視角切換及全螢幕
- 骨骼、肌肉、內臟、神經、血液循環等系統圖層
- 解剖結構搜尋、點選資訊卡與教學摘要
- 匯入單一 GLB，或從 `public/models/manifest.json` 載入多個系統模型
- PNG 截圖匯出
- PWA 安裝與服務工作者快取
- Capacitor Android / iOS 封裝設定

## Z-Anatomy 人體模型

網站預設內建的是介面示意模型，不是醫學級完整人體。官方 Blender 模型尚未自動匯入。請參考 `scripts/export_zanatomy_to_glb.py` 及 `ATTRIBUTION.md`：

1. 從 <https://github.com/Z-Anatomy/Models-of-human-anatomy> 取得官方模型。
2. 依官方方式在 Blender 安裝 Z-Anatomy Application Template。
3. 使用本專案 Blender 腳本按系統匯出 GLB，放入 `public/models/`。
4. 檢查匯出的 `manifest.json`、系統分類與標籤，之後再部署。

**授權提醒：** Z-Anatomy 主要內容採 CC BY-SA 4.0，衍生內容須署名並以相同方式分享；上游還包含部分 CC BY-NC / CC BY-NC-SA 第三方素材。商用前需逐項審核授權並排除不可商用素材。

## 手機與 iPad

部署 HTTPS 後可用 Safari / Chrome 加入主畫面，以 PWA 方式使用。Android 原生 App 可使用 Android Studio；iOS 原生 App 需要 macOS 與 Xcode：

```bash
npx cap add android
npx cap sync android
npx cap open android
```

```bash
npx cap add ios
npx cap sync ios
npx cap open ios
```

## GitHub Pages

`.github/workflows/deploy.yml` 會在推送到 `main` 時自動建置並部署。第一次部署時，請在 Repository 的 **Settings → Pages** 確認 Source 設為 **GitHub Actions**；接著在 **Actions** 查看部署狀態。預期網址：

<https://black-cat-002.github.io/anatomy/>

若 GitHub 帳號尚未授權 Pages，首次 workflow 可能需要在 Repository Settings 補上權限。

## 重要限制

此專案供解剖學教育與自學，不提供診斷、治療、手術規劃或臨床決策用途。正式上線前應由專業人員核對模型、解剖名稱和教學內容。
