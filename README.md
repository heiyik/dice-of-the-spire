# 骰命之塔 | Dice of the Spire

融合 **Balatro 撲克構築** 與 **Slay the Spire 戰術爬塔** 的 3D 骰子撲克 Roguelike 網頁遊戲（零外部依賴 TypeScript + 原生 WebGL，支援 PC 與手機 16:9 橫屏遊玩）。

- **GitHub Pages 線上遊玩網址**：https://heiyik.github.io/dice-of-the-spire/
- **itch.io 上架包**：[dice-of-the-spire-itch.zip](./dice-of-the-spire-itch.zip)

---

## 核心特色

- **6 粒 3D 寶石骰子與 WebGL 渲染**
  - 初始 6 粒骰子共 36 面精準分配 **紅（火）／藍（水）／綠（木）／金（光）** 各 9 面，每粒涵蓋 1–6 點與全部四色。
  - **戰鬥 3D 擲骰盤**：拋擲翻滾動畫、點擊選取抬升、可透過「幻影魔骰」召喚半透明發光第 7 粒虛擬骰 7 選 5。
  - **3D 改裝工坊**：360° 自由拖曳旋轉與點擊骰面，支援與右側 6 面展開圖同步對焦；採 **永久替換制**（初始面鎖定不可跨骰移動、被覆蓋後於確認時永久消失，未安裝功能面於確認後全數刪除）。
- **10 種撲克戰術牌型與自動最優解算**
  - 每回合 **2 次免費重擲**，選出 5 粒打出高牌、一對、兩對（2 段）、三條（易傷）、同花（全體 AOE）、順子（穿透護盾）、葫蘆（護盾＋回血）、鐵支（暈眩／Boss 虛弱）、同花順（穿透 AOE＋易傷）或五條爆發。
  - 支援雙點數、雙色、奇／偶數、百搭點數／花色、星辰全能、元素共鳴、AOE 爆裂等 14 類功能面。
- **四色元素相剋矩陣**
  - **火（紅）＞ 木（綠）＞ 水（藍）＞ 火（紅）**；**光（金）僅剋 不死（💀）**（`×1.25`，搭配「元素稜鏡」提升至 `×1.6`）。
  - 打出單色 5 粒（含雙色／百搭色自動融色）或透過元素附魔裝備／消耗品即可觸發對應屬性。
- **Tier 1–4 分級機率與負面代價**
  - 所有功能骰面、裝備（上限 3 件）、消耗品（初始上限 2 件，可藉裝備擴充至 3–5 件）皆分 T1–T4 稀有度與動態掉落機率；高階效果伴隨扣血、減盾、降重擲或降基礎傷等明確負面代價。
- **三幕 15 關＋無盡模式**
  - 每關戰勝 3 選 1 功能面並改裝後，透過 3 選 1 路線前往普通戰、菁英戰、流浪魔商鋪（刷新與 50% 出售）、3 階付費回復基地或奇遇事件；內建 **繁體中文／EN 即時切換**、程序合成桌遊音效與 `localStorage` 自動存檔。

---

## 本機運行方式

### 方式一：直接運行靜態編譯版（無需安裝任何套件）
```bash
# 於專案根目錄執行 Python 本機伺服器（macOS / Linux）
python3 -m http.server 8000 --directory docs
# Windows
py -m http.server 8000 --directory docs
```
接著用瀏覽器開啟 `http://localhost:8000` 即可遊玩。

### 方式二：開發、測試與重新打包（需 Node.js 22+，免 `npm install`）
```bash
# 執行全部自動化單元測試（node --test）
npm test

# 編譯並更新 docs/（用於 GitHub Pages）
npm run build:pages

# 編譯並重新打包 itch.io 上架用 zip
npm run build:itch

# 本機預覽 dist/（埠號 4173）
npm run preview
```

---

## itch.io 上架設定建議

1. **Kind of project**：`HTML`
2. 上傳 `dice-of-the-spire-itch.zip` 並勾選 **This file will be played in the browser**
3. **Viewport dimensions**：`1280 × 720`，勾選 **Fullscreen button** 與 **Mobile friendly**
