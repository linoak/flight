# 🔦 手電筒 PWA 應用程式

一個簡單易用的手電筒 Progressive Web App (PWA)，可以在手機上安裝並使用。

## ✨ 功能特色

- **📱 PWA 支援**: 可以在手機首頁安裝，像原生應用程式一樣使用
- **💡 手電筒控制**: 使用手機的閃光燈功能
- **🔄 離線支援**: 即使沒有網路也能正常使用
- **📱 響應式設計**: 適配各種手機螢幕尺寸
- **⚡ 快速開啟**: 一鍵開啟/關閉手電筒
- **🔋 省電模式**: 自動關閉功能，節省電池
- **🎨 現代化 UI**: 美觀的漸層背景和動畫效果

## 🚀 快速開始

### 1. 本地開發

```bash
# 克隆專案
git clone <repository-url>
cd flashlight-pwa

# 啟動本地伺服器
# 使用 Python
python -m http.server 8000

# 或使用 Node.js
npx serve .

# 或使用 PHP
php -S localhost:8000
```

### 2. 部署到伺服器

將所有文件上傳到支援 HTTPS 的 Web 伺服器即可。

## 📱 安裝方法

### Android 用戶
1. 在 Chrome 瀏覽器中開啟應用程式
2. 點擊瀏覽器選單中的「安裝應用程式」
3. 或點擊應用程式中的「安裝應用程式」按鈕
4. 確認安裝，應用程式將出現在手機首頁

### iOS 用戶
1. 在 Safari 瀏覽器中開啟應用程式
2. 點擊分享按鈕
3. 選擇「加入主畫面」
4. 確認加入，應用程式將出現在手機首頁

## 🔧 技術架構

- **前端**: HTML5, CSS3, JavaScript (ES6+)
- **PWA**: Service Worker, Web App Manifest
- **手電筒 API**: MediaDevices API, Torch API
- **響應式設計**: CSS Grid, Flexbox, Media Queries

## 📁 專案結構

```
flashlight-pwa/
├── index.html          # 主要 HTML 文件
├── styles.css          # CSS 樣式文件
├── app.js             # 主要 JavaScript 邏輯
├── sw.js              # Service Worker
├── manifest.json      # PWA Manifest
├── icons/             # 應用程式圖標
│   ├── icon-72x72.png
│   ├── icon-96x96.png
│   ├── icon-128x128.png
│   ├── icon-144x144.png
│   ├── icon-152x152.png
│   ├── icon-192x192.png
│   ├── icon-384x384.png
│   └── icon-512x512.png
└── README.md          # 專案說明文件
```

## 🛠️ 開發說明

### 手電筒功能實現

應用程式使用 MediaDevices API 來控制手機的閃光燈：

```javascript
// 獲取相機權限
const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: 'environment' }
});

// 開啟手電筒
const videoTrack = stream.getVideoTracks()[0];
await videoTrack.applyConstraints({
    advanced: [{ torch: true }]
});
```

### PWA 功能

- **Service Worker**: 提供離線支援和快取功能
- **Web App Manifest**: 定義應用程式的基本信息和安裝配置
- **安裝提示**: 自動檢測並顯示安裝按鈕

### 響應式設計

使用 CSS Grid 和 Flexbox 實現響應式佈局：

```css
@media (max-width: 480px) {
    .flashlight-button {
        width: 180px;
        height: 180px;
    }
}
```

## 🔒 權限要求

應用程式需要以下權限：

- **相機權限**: 用於控制閃光燈
- **網路權限**: 用於 PWA 安裝和更新

## 🌐 瀏覽器支援

- ✅ Chrome 50+
- ✅ Firefox 44+
- ✅ Safari 11.1+
- ✅ Edge 17+

## 📝 注意事項

1. **HTTPS 要求**: PWA 功能需要 HTTPS 環境
2. **設備支援**: 並非所有設備都支援手電筒控制
3. **權限管理**: 用戶需要授予相機權限
4. **電池消耗**: 長時間使用會消耗電池

## 🤝 貢獻

歡迎提交 Issue 和 Pull Request！

## 📄 授權

MIT License

## 📞 聯絡方式

如有問題或建議，請透過以下方式聯絡：

- Email: [your-email@example.com]
- GitHub: [your-github-username]

---

**享受使用手電筒應用程式！** 🔦✨
