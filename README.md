# 婚禮參加回應系統

一個簡單而優雅的婚禮參加回應系統，讓賓客可以輕鬆回應是否參加婚禮。

## 功能特色

- 📝 參加回應表單
- 📊 統計頁面
- 💬 留言功能
- 📱 響應式設計
- 🎨 優雅美觀的界面

## 本地運行

1. 安裝依賴：
```bash
npm install
```

2. 啟動服務器：
```bash
npm start
```

3. 訪問網站：
- 主頁：http://localhost:3000
- 統計頁面：http://localhost:3000/stats.html
- 管理後台：http://localhost:3000/admin.html

## 部署到 Vercel

1. 安裝 Vercel CLI：
```bash
npm i -g vercel
```

2. 登入 Vercel：
```bash
vercel login
```

3. 部署：
```bash
vercel
```

## 部署到其他平台

### Railway
1. 連接 GitHub 倉庫
2. 自動部署

### Heroku
1. 創建 Heroku 應用
2. 連接 GitHub 倉庫
3. 設置環境變數

### Netlify
1. 使用 Netlify Functions
2. 上傳項目文件

## 環境變數

- `PORT`: 服務器端口（默認 3000）
- `NODE_ENV`: 環境模式（development/production）

## 技術棧

- Node.js + Express
- HTML5 + CSS3 + JavaScript
- 響應式設計
- RESTful API

## 文件結構

```
├── server.js          # 主服務器文件
├── index.html         # 主頁
├── stats.html         # 統計頁面
├── admin.html         # 管理後台
├── style.css          # 樣式文件
├── script.js          # 前端邏輯
├── package.json       # 項目配置
└── vercel.json        # Vercel 部署配置
```

## 授權

MIT License
