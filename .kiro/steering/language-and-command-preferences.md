---
修改日期：2025-01-21
版本：1.0
---

# 語言與指令偏好設定

## 語言規範

- **對話語言：** 所有對話和回覆必須使用**繁體中文**
- **技術術語：** 保留英文專有名詞（如 Component、Service、Signal 等），但說明使用繁體中文
- **代碼註解：** 代碼內的註解使用繁體中文

## 指令規範

- **Shell 指令：** 必須使用 **Git Bash** 指令格式
- **禁止使用：** Windows CMD 或 PowerShell 特定語法
- **範例：**
  - ✅ 正確：`ls -la`、`rm -rf folder`、`cp -r source dest`
  - ❌ 錯誤：`dir`、`Remove-Item`、`Copy-Item`

## 路徑格式

- 使用 Unix 風格路徑分隔符：`/`（而非 `\`）
- 範例：`src/app/features/cart/cart.component.ts`
