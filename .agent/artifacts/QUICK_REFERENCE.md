# PDF 工具 UI/UX 重新設計 - 快速參考指南

## 🎯 重新設計概要

本次重新設計在**保持現有 Adobe 紅色品牌風格**的基礎上，全面升級了視覺品質和使用者體驗，引入現代化的設計元素和流暢的微動畫。

---

## 📋 主要改進項目

### 1️⃣ 視覺系統升級
- ✨ **玻璃擬態效果**: 所有卡片採用半透明背景和背景模糊
- 🌈 **漸變背景**: 更柔和的漸層背景替代單色
- 🎨 **5級陰影系統**: xs → sm → md → lg → xl
- 💎 **精緻的色彩**: 改進的對比度和視覺層次

### 2️⃣ 互動動畫
- 🔴 **按鈕**: 漸變背景 + 光澤掃過 + 波紋效果
- ☁️ **上傳區**: 浮動圖示 + 發光效果 + 邊框動畫
- 📄 **檔案卡**: 左側紅條 + 懸浮提升 + 滑動效果
- ⚡ **進度條**: 漸變條 + 閃爍動畫
- 👣 **頁尾**: 卡片浮起 + 圖示旋轉

### 3️⃣ 表單元素
- 🎚️ **Range Slider**: 圓形滑塊 + 發光 + Hover 放大
- ☑️ **Checkbox**: 漸變選中 + 發光邊框
- 📝 **Input**: 玻璃效果 + Focus 上浮 + 紅色發光

### 4️⃣ 附加功能
- 🖱️ **自定義捲軸**: 美化的滾動條樣式
- 🎯 **選取效果**: Adobe 紅色高亮
- ♿ **無障礙**: `prefers-reduced-motion` 支援
- 🔍 **焦點樣式**: 統一的紅色輪廓

---

## 🎨 色彩變數速查

```css
/* Adobe 品牌色 */
--adobe-red: #EB1000;
--adobe-red-light: #FF2E1F;
--adobe-dark-red: #C41E00;
--adobe-red-glow: rgba(235, 16, 0, 0.15);

/* 背景色彩 (淺色) */
--bg-primary: #ffffff;
--bg-secondary: #f8f9fa;
--bg-tertiary: #fafbfc;
--bg-gradient: linear-gradient(135deg, #fafbfc 0%, #f1f3f5 100%);

/* 背景色彩 (深色) */
--bg-primary: #0f1117;
--bg-secondary: #1a1d29;
--bg-tertiary: #1f2332;
--bg-gradient: linear-gradient(135deg, #1a1d29 0%, #13151f 100%);

/* 陰影系統 */
--shadow-xs: 0 1px 2px rgba(0, 0, 0, 0.04);
--shadow-sm: 0 2px 4px rgba(0, 0, 0, 0.06), 0 1px 2px rgba(0, 0, 0, 0.03);
--shadow-md: 0 4px 8px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.04);
--shadow-lg: 0 8px 16px rgba(0, 0, 0, 0.1), 0 4px 8px rgba(0, 0, 0, 0.06);
--shadow-xl: 0 16px 32px rgba(0, 0, 0, 0.12), 0 8px 16px rgba(0, 0, 0, 0.08);

/* 玻璃效果 */
--backdrop-filter: blur(12px) saturate(180%);
```

---

## 🎭 關鍵動畫

| 動畫名稱 | 用途 | 時長 |
|---------|------|------|
| `pulse-glow` | 標題圖示發光 | 3s |
| `float` | 上傳圖示浮動 | 3s |
| `shimmer` | 進度條閃爍 | 2s |
| `fade-in` | 通用淡入 | 0.5s |
| `page-load` | 頁面載入 | 0.6s |

---

## 📐 關鍵尺寸

| 元素 | 尺寸 |
|------|------|
| 圓角 (小) | 12px |
| 圓角 (中) | 16px |
| 圓角 (大) | 20-24px |
| 卡片內距 | 2rem (32px) |
| 按鈕內距 | 12-14px (垂直), 28-32px (水平) |
| 間距 | 16-24px |

---

## 🎯 使用指南

### 如何應用到新元素

#### 玻璃卡片
```css
.your-card {
    background: var(--card-bg);
    backdrop-filter: var(--backdrop-filter);
    -webkit-backdrop-filter: var(--backdrop-filter);
    border: 1px solid var(--card-border);
    border-radius: 20px;
    box-shadow: var(--shadow-md);
}
```

#### 發光按鈕
```css
.your-button {
    background: linear-gradient(135deg, var(--adobe-red) 0%, var(--adobe-dark-red) 100%);
    box-shadow: var(--shadow-sm), 0 4px 12px var(--adobe-red-glow);
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.your-button:hover {
    transform: translateY(-2px);
    box-shadow: var(--shadow-lg), 0 8px 20px var(--adobe-red-glow);
}
```

#### Hover 提升效果
```css
.your-element {
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.your-element:hover {
    transform: translateY(-4px);
    box-shadow: var(--shadow-lg);
}
```

---

## 🔧 過渡函數

使用統一的緩動函數以保持一致性：
```css
transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
```

這個緩動曲線提供：
- 快速開始
- 平滑加速
- 優雅減速
- 自然停止

---

## ✅ 設計檢查清單

在添加新組件時，確保：

- [ ] 使用 CSS 變數而非硬編碼顏色
- [ ] 添加適當的 hover 狀態
- [ ] 包含過渡動畫
- [ ] 支援深色模式
- [ ] 提供鍵盤焦點樣式
- [ ] 測試 `prefers-reduced-motion`
- [ ] 使用語義化的圓角值
- [ ] 應用合適的陰影層級
- [ ] 添加適當的間距

---

## 🌓 深色模式支援

所有 CSS 變數都自動適應深色模式：

```css
@media (prefers-color-scheme: dark) {
    :root {
        /* 自動切換暗色值 */
    }
}
```

無需額外代碼，所有元素自動支援深色模式！

---

## 📱 響應式斷點

| 裝置 | 寬度 | 調整 |
|------|------|------|
| 手機 | < 768px | 堆疊布局、較小字體 |
| 平板 | 768px - 1024px | 中等間距 |
| 桌面 | > 1024px | 完整效果

---

## 🎓 設計原則

1. **一致性**: 使用統一的變數和樣式
2. **層次感**: 利用陰影和深度表現重要性
3. **流暢性**: 所有互動都有平滑的動畫
4. **可訪問性**: 支援鍵盤導航和減少動畫
5. **品牌識別**: 保持 Adobe 紅色主題

---

## 🚀 效能提示

- ✅ 使用 `transform` 而非 `position` 進行動畫
- ✅ 利用 CSS 變數減少重複計算
- ✅ 使用 `will-change` 優化複雜動畫
- ✅ 限制 `backdrop-filter` 的使用範圍

---

## 📚 參考資源

- [完整設計文檔](./UI_REDESIGN_SUMMARY.md)
- CSS 檔案: `src/styles/style.css`
- HTML 範本: `index.html`

---

**最後更新**: 2026-01-28  
**設計系統版本**: 2.0  
**主題**: Adobe 風格現代化
