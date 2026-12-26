import { getDefaultBooksForRoom, DEFAULT_WEALTH_INBOX } from "./data/blueprint.js?v=20261225v";
import { safeGetStorage, safeSetStorage } from "./services/storage.js?v=20261225v";
import { initVisionBoard } from "./services/visionboard.js?v=20261226q";

(() => {
  "use strict";

  const STORAGE_KEY = "virtual_villa_hq_v2";
  const THEME_KEY = "virtual_villa_hq_theme_mode";

  /* =========================================================
     Unified Cute Chibi SVG Vector Illustrations (Zero Emojis)
     ========================================================= */
  const EXPERT_SVGS = {
    robot: `
      <svg viewBox="0 0 96 96" fill="none" class="anim-breathe">
        <line x1="48" y1="12" x2="48" y2="24" stroke="#4F6278" stroke-width="3" stroke-linecap="round"/>
        <circle cx="48" cy="10" r="4.5" fill="#4BA3FF" class="anim-flicker"/>
        <rect x="20" y="24" width="56" height="44" rx="18" fill="#FFFFFF" stroke="#364659" stroke-width="3"/>
        <rect x="27" y="34" width="42" height="22" rx="10" fill="#1E2B3A"/>
        <g class="anim-blink">
          <rect x="35" y="40" width="8" height="10" rx="3" fill="#5CC8FF"/>
          <rect x="53" y="40" width="8" height="10" rx="3" fill="#5CC8FF"/>
        </g>
        <rect x="13" y="40" width="7" height="14" rx="3.5" fill="#CBD5E1" stroke="#364659" stroke-width="2.5"/>
        <rect x="76" y="40" width="7" height="14" rx="3.5" fill="#CBD5E1" stroke="#364659" stroke-width="2.5"/>
        <rect x="30" y="68" width="36" height="20" rx="10" fill="#EDF2F7" stroke="#364659" stroke-width="3"/>
        <circle cx="48" cy="78" r="4" fill="#5CC8FF"/>
      </svg>
    `,
    owl: `
      <svg viewBox="0 0 96 96" fill="none" class="anim-breathe">
        <path d="M26 30L22 18L36 25M70 30L74 18L60 25" fill="#8B6F52" stroke="#3E3228" stroke-width="2.5" stroke-linejoin="round"/>
        <ellipse cx="48" cy="54" rx="28" ry="30" fill="#9A7D5E" stroke="#3E3228" stroke-width="3"/>
        <ellipse cx="48" cy="61" rx="18" ry="20" fill="#F4EDE4"/>
        <g class="anim-blink">
          <circle cx="37" cy="43" r="9" fill="#FFFFFF" stroke="#3E3228" stroke-width="2.5"/>
          <circle cx="59" cy="43" r="9" fill="#FFFFFF" stroke="#3E3228" stroke-width="2.5"/>
          <circle cx="38" cy="43" r="3.8" fill="#2D2620"/>
          <circle cx="58" cy="43" r="3.8" fill="#2D2620"/>
        </g>
        <line x1="46" y1="43" x2="50" y2="43" stroke="#3E3228" stroke-width="2"/>
        <path d="M44 50L48 56L52 50Z" fill="#E39B47" stroke="#3E3228" stroke-width="1.8" stroke-linejoin="round"/>
        <rect x="33" y="61" width="22" height="18" rx="3" fill="#4A6B8A" stroke="#3E3228" stroke-width="2"/>
        <line x1="38" y1="67" x2="50" y2="67" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
        <line x1="38" y1="72" x2="47" y2="72" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
        <path d="M22 58C18 66 24 76 32 76" stroke="#3E3228" stroke-width="3" stroke-linecap="round"/>
        <path d="M74 58C78 66 72 76 62 72" stroke="#3E3228" stroke-width="3" stroke-linecap="round"/>
      </svg>
    `,
    fox: `
      <svg viewBox="0 0 96 96" fill="none" class="anim-breathe">
        <ellipse cx="44" cy="83" rx="28" ry="7" fill="#D2B48C" stroke="#5A4634" stroke-width="2.5"/>
        <path d="M24 38L18 16L38 26Z" fill="#DF8547" stroke="#4A3222" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M64 38L70 16L50 26Z" fill="#DF8547" stroke="#4A3222" stroke-width="2.5" stroke-linejoin="round"/>
        <ellipse cx="44" cy="46" rx="24" ry="20" fill="#E58D4E" stroke="#4A3222" stroke-width="3"/>
        <path d="M22 48C26 60 36 66 44 66C52 66 62 60 66 48C58 50 51 54 44 54C37 54 30 50 22 48Z" fill="#FFF7EE"/>
        <g class="anim-blink">
          <path d="M32 42Q36 46 40 42" stroke="#3B291E" stroke-width="2.5" stroke-linecap="round"/>
          <path d="M48 42Q52 46 56 42" stroke="#3B291E" stroke-width="2.5" stroke-linecap="round"/>
        </g>
        <circle cx="44" cy="51" r="2.8" fill="#3B291E"/>
        <ellipse cx="44" cy="72" rx="18" ry="12" fill="#E58D4E" stroke="#4A3222" stroke-width="2.8"/>
        <rect x="70" y="69" width="14" height="12" rx="3" fill="#F8F4EE" stroke="#5A4634" stroke-width="2"/>
        <path d="M74 64C74 60 76 58 76 54" stroke="#A6B4C2" stroke-width="2" stroke-linecap="round" class="anim-steam"/>
        <path d="M80 65C80 61 82 59 82 55" stroke="#A6B4C2" stroke-width="2" stroke-linecap="round" class="anim-steam"/>
      </svg>
    `,
    bear: `
      <svg viewBox="0 0 96 96" fill="none" class="anim-breathe">
        <circle cx="24" cy="28" r="9" fill="#8C6245" stroke="#3A2B22" stroke-width="2.8"/>
        <circle cx="62" cy="28" r="9" fill="#8C6245" stroke="#3A2B22" stroke-width="2.8"/>
        <path d="M18 44C18 24 68 24 68 44" stroke="#2B3440" stroke-width="4" stroke-linecap="round"/>
        <ellipse cx="43" cy="48" rx="24" ry="22" fill="#A07252" stroke="#3A2B22" stroke-width="3"/>
        <rect x="14" y="40" width="8" height="16" rx="4" fill="#344050" stroke="#1E252E" stroke-width="2"/>
        <rect x="64" y="40" width="8" height="16" rx="4" fill="#344050" stroke="#1E252E" stroke-width="2"/>
        <ellipse cx="43" cy="54" rx="10" ry="7.5" fill="#EFE2D3"/>
        <circle cx="43" cy="52" r="2.8" fill="#2E221B"/>
        <g class="anim-blink">
          <circle cx="34" cy="44" r="2.8" fill="#2E221B"/>
          <circle cx="52" cy="44" r="2.8" fill="#2E221B"/>
        </g>
        <rect x="26" y="68" width="34" height="18" rx="9" fill="#5D748B" stroke="#2D3748" stroke-width="2.5"/>
        <!-- Mini dual trading screen -->
        <rect x="63" y="62" width="24" height="18" rx="3" fill="#182230" stroke="#344050" stroke-width="2"/>
        <g class="anim-flicker">
          <line x1="68" y1="75" x2="68" y2="68" stroke="#3BD18B" stroke-width="2.5"/>
          <line x1="74" y1="73" x2="74" y2="65" stroke="#3BD18B" stroke-width="2.5"/>
          <line x1="80" y1="74" x2="80" y2="69" stroke="#F06E6E" stroke-width="2.5"/>
        </g>
      </svg>
    `,
    cat: `
      <svg viewBox="0 0 96 96" fill="none" class="anim-breathe">
        <path d="M24 34L20 15L38 25Z" fill="#CBD5E1" stroke="#334155" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M64 34L68 15L50 25Z" fill="#CBD5E1" stroke="#334155" stroke-width="2.5" stroke-linejoin="round"/>
        <ellipse cx="44" cy="46" rx="24" ry="20" fill="#E2E8F0" stroke="#334155" stroke-width="3"/>
        <g class="anim-blink">
          <circle cx="35" cy="44" r="3" fill="#2A3340"/>
          <circle cx="53" cy="44" r="3" fill="#2A3340"/>
        </g>
        <path d="M41 50H47L44 54Z" fill="#E38A96"/>
        <path d="M18 48H27M18 53H27M61 48H70M61 53H70" stroke="#64748B" stroke-width="1.8" stroke-linecap="round"/>
        <rect x="28" y="66" width="32" height="20" rx="10" fill="#F8FAFC" stroke="#334155" stroke-width="2.6"/>
        <path d="M44 66L40 77L44 82L48 77Z" fill="#3B6E8C"/>
        <!-- Mini Magnifier -->
        <circle cx="72" cy="60" r="8" fill="rgba(162,218,255,0.45)" stroke="#334155" stroke-width="2.5"/>
        <line x1="78" y1="66" x2="84" y2="73" stroke="#334155" stroke-width="3" stroke-linecap="round"/>
      </svg>
    `,
    penguin: `
      <svg viewBox="0 0 96 96" fill="none" class="anim-breathe">
        <ellipse cx="46" cy="54" rx="24" ry="31" fill="#2E3A4A" stroke="#1E2733" stroke-width="3"/>
        <ellipse cx="46" cy="59" rx="16" ry="24" fill="#FFFFFF"/>
        <g class="anim-blink">
          <circle cx="39" cy="41" r="2.8" fill="#1E2733"/>
          <circle cx="53" cy="41" r="2.8" fill="#1E2733"/>
        </g>
        <path d="M42 46L46 51L50 46Z" fill="#EFA147"/>
        <path d="M39 54L46 57L53 54L46 51Z" fill="#222A36"/>
        <rect x="52" y="59" width="21" height="20" rx="3" fill="#466B5A" stroke="#1E2733" stroke-width="2"/>
        <line x1="57" y1="66" x2="68" y2="66" stroke="#E2E8F0" stroke-width="2" stroke-linecap="round"/>
        <line x1="57" y1="71" x2="65" y2="71" stroke="#E2E8F0" stroke-width="2" stroke-linecap="round"/>
        <ellipse cx="36" cy="85" rx="7" ry="3.5" fill="#EFA147"/>
        <ellipse cx="56" cy="85" rx="7" ry="3.5" fill="#EFA147"/>
      </svg>
    `,
    shiba: `
      <svg viewBox="0 0 96 96" fill="none" class="anim-breathe">
        <path d="M24 36L19 16L37 26Z" fill="#D9944E" stroke="#4D3520" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M62 36L67 16L49 26Z" fill="#D9944E" stroke="#4D3520" stroke-width="2.5" stroke-linejoin="round"/>
        <ellipse cx="43" cy="46" rx="24" ry="21" fill="#E4A35D" stroke="#4D3520" stroke-width="3"/>
        <path d="M22 50C25 60 34 65 43 65C52 65 61 60 64 50C56 50 51 54 43 54C35 54 30 50 22 50Z" fill="#FFF7EB"/>
        <g class="anim-blink">
          <circle cx="34" cy="44" r="2.8" fill="#322316"/>
          <circle cx="52" cy="44" r="2.8" fill="#322316"/>
        </g>
        <circle cx="43" cy="51" r="2.6" fill="#322316"/>
        <rect x="27" y="67" width="32" height="20" rx="8" fill="#CBD5E1" stroke="#3B4656" stroke-width="2.6"/>
        <path d="M43 67L40 77L43 82L46 77Z" fill="#2E5984"/>
        <!-- Leather briefcase -->
        <rect x="64" y="68" width="22" height="17" rx="3" fill="#7D5234" stroke="#3A2618" stroke-width="2"/>
        <path d="M71 68V64H79V68" stroke="#3A2618" stroke-width="2" fill="none"/>
      </svg>
    `,
    kangaroo: `
      <svg viewBox="0 0 96 96" fill="none" class="anim-breathe">
        <ellipse cx="32" cy="24" rx="5" ry="12" transform="rotate(-14 32 24)" fill="#C68854" stroke="#4D3422" stroke-width="2.5"/>
        <ellipse cx="56" cy="24" rx="5" ry="12" transform="rotate(14 56 24)" fill="#C68854" stroke="#4D3422" stroke-width="2.5"/>
        <ellipse cx="44" cy="48" rx="22" ry="20" fill="#D49661" stroke="#4D3422" stroke-width="3"/>
        <!-- Cream bucket hat -->
        <path d="M24 35C24 23 64 23 64 35Z" fill="#F2E9D8" stroke="#5A4B3B" stroke-width="2.4"/>
        <ellipse cx="44" cy="36" rx="26" ry="5" fill="#F2E9D8" stroke="#5A4B3B" stroke-width="2.4"/>
        <g class="anim-blink">
          <circle cx="36" cy="47" r="2.8" fill="#322316"/>
          <circle cx="52" cy="47" r="2.8" fill="#322316"/>
        </g>
        <ellipse cx="44" cy="54" rx="6" ry="4" fill="#F5DFC6"/>
        <circle cx="44" cy="53" r="2.3" fill="#322316"/>
        <rect x="29" y="68" width="30" height="19" rx="9" fill="#D49661" stroke="#4D3422" stroke-width="2.6"/>
        <!-- Travel Map -->
        <path d="M62 64L70 60L78 64L86 60V78L78 82L70 78L62 82Z" fill="#E8F1E4" stroke="#435B46" stroke-width="2" stroke-linejoin="round"/>
      </svg>
    `,
    redpanda: `
      <svg viewBox="0 0 96 96" fill="none" class="anim-breathe">
        <path d="M24 34L19 18L36 25Z" fill="#C45D3A" stroke="#47271E" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M64 34L69 18L52 25Z" fill="#C45D3A" stroke="#47271E" stroke-width="2.5" stroke-linejoin="round"/>
        <ellipse cx="44" cy="46" rx="25" ry="20" fill="#CC6641" stroke="#47271E" stroke-width="3"/>
        <ellipse cx="32" cy="49" rx="7" ry="5.5" fill="#FFF7EE"/>
        <ellipse cx="56" cy="49" rx="7" ry="5.5" fill="#FFF7EE"/>
        <ellipse cx="44" cy="54" rx="8" ry="6" fill="#FFF7EE"/>
        <g class="anim-blink">
          <circle cx="35" cy="44" r="2.8" fill="#2A1D18"/>
          <circle cx="53" cy="44" r="2.8" fill="#2A1D18"/>
        </g>
        <circle cx="44" cy="52" r="2.4" fill="#2A1D18"/>
        <rect x="28" y="66" width="32" height="20" rx="10" fill="#5D8067" stroke="#2D3D31" stroke-width="2.6"/>
        <!-- Film Camera -->
        <rect x="35" y="70" width="18" height="12" rx="3" fill="#2E3742" stroke="#181D24" stroke-width="1.8"/>
        <circle cx="44" cy="76" r="3.5" fill="#9BD1F2" stroke="#FFFFFF" stroke-width="1.2"/>
      </svg>
    `
  };

  const DOG_SVGS = {
    husky: `
      <svg viewBox="0 0 72 56" fill="none">
        <path d="M10 28C4 22 4 12 12 12" stroke="#64748B" stroke-width="5" stroke-linecap="round" class="anim-wag"/>
        <ellipse cx="34" cy="36" rx="19" ry="12" fill="#E2E8F0" stroke="#334155" stroke-width="2.4"/>
        <rect x="21" y="42" width="6" height="11" rx="3" fill="#FFFFFF" stroke="#334155" stroke-width="2"/>
        <rect x="40" y="42" width="6" height="11" rx="3" fill="#FFFFFF" stroke="#334155" stroke-width="2"/>
        <path d="M46 18L44 7L53 15Z" fill="#475569" stroke="#334155" stroke-width="2" stroke-linejoin="round"/>
        <path d="M56 18L61 7L64 19Z" fill="#475569" stroke="#334155" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="54" cy="26" r="12" fill="#FFFFFF" stroke="#334155" stroke-width="2.4"/>
        <path d="M44 21C47 14 58 14 63 21C58 22 54 24 54 24C54 24 49 22 44 21Z" fill="#475569"/>
        <circle cx="50" cy="25" r="2.2" fill="#5CC8FF"/>
        <circle cx="58" cy="25" r="2.2" fill="#5CC8FF"/>
        <circle cx="54" cy="30" r="2" fill="#1E293B"/>
      </svg>
    `,
    golden: `
      <svg viewBox="0 0 72 56" fill="none">
        <path d="M12 31C5 26 4 17 11 16" stroke="#DFA44E" stroke-width="5.5" stroke-linecap="round" class="anim-wag"/>
        <ellipse cx="34" cy="36" rx="19" ry="12" fill="#F0BD6E" stroke="#6E4B1E" stroke-width="2.4"/>
        <rect x="21" y="42" width="6" height="11" rx="3" fill="#F0BD6E" stroke="#6E4B1E" stroke-width="2"/>
        <rect x="40" y="42" width="6" height="11" rx="3" fill="#F0BD6E" stroke="#6E4B1E" stroke-width="2"/>
        <circle cx="54" cy="26" r="12" fill="#F5CB84" stroke="#6E4B1E" stroke-width="2.4"/>
        <ellipse cx="44" cy="28" rx="4" ry="8" fill="#DFA44E" stroke="#6E4B1E" stroke-width="1.8"/>
        <ellipse cx="64" cy="28" rx="4" ry="8" fill="#DFA44E" stroke="#6E4B1E" stroke-width="1.8"/>
        <circle cx="50" cy="25" r="2" fill="#3B2811"/>
        <circle cx="58" cy="25" r="2" fill="#3B2811"/>
        <circle cx="54" cy="30" r="2.2" fill="#3B2811"/>
      </svg>
    `
  };

  const INDOOR_PLANT_SVG = `
    <svg class="indoor-plant" viewBox="0 0 28 48" fill="none" aria-hidden="true">
      <path d="M14 34V18" stroke="#4D7C52" stroke-width="2" stroke-linecap="round"/>
      <ellipse cx="9" cy="20" rx="6" ry="4" transform="rotate(-24 9 20)" fill="#63A368"/>
      <ellipse cx="19" cy="16" rx="6" ry="4" transform="rotate(24 19 16)" fill="#4D8A54"/>
      <ellipse cx="14" cy="10" rx="4.5" ry="6" fill="#77B97B"/>
      <path d="M7 34H21L19 45H9L7 34Z" fill="#D2C7B8" stroke="#6B6258" stroke-width="1.5"/>
    </svg>
  `;

  /* =========================================================
     Room Definitions & Starter Seed Data
     ========================================================= */
  const FLOORS_META = [
    { level: "01–03", subtitle: "思考・策略" },
    { level: "04–06", subtitle: "投資・財富" },
    { level: "07–09", subtitle: "事業・生活" }
  ];

  const DEFAULT_ROOMS = [
    {
      id: "ai-lab",
      floor: "02",
      code: "02 | AI 工具實驗室",
      name: "AI 工具實驗室",
      expertName: "AI 機械人",
      svgKey: "robot",
      greeting: "連線穩定。隨時為你進行工具實驗與自動化協助。",
      specialties: ["Agent Skills", "GitHub 開源工具", "google-gemini/demolab", "自動化開發"],
      files: [
        {
          id: "seed-ai-1",
          title: "google-gemini/demolab",
          type: "Bookmark",
          url: "",
          date: "2026-12-24",
          summary: "官方 GitHub 代理技能庫與前沿 Gemini 應用實驗室書籤。",
          tags: ["GitHub", "Gemini", "demolab"]
        },
        {
          id: "seed-ai-2",
          title: "Google Gemini DemoLab — 代理技能庫筆記",
          type: "Note",
          url: "",
          date: "2026-12-24",
          summary: "整理 4 大核心技能：deep-research、gemini-frontend-design、nano-banana-parallax、research-visuals。",
          tags: ["Agent Skills", "demolab", "AI"]
        },
        {
          id: "seed-ai-3",
          title: "Bloomberg 替代終端開發藍圖：即時金融 API 與 OpenBB 架構借鏡（2026-12-24）",
          type: "Architecture",
          url: "",
          date: "2026-12-24",
          summary: "借鏡 OpenBB 架構，規劃低成本即時金融數據串接與研究終端介面。",
          tags: ["OpenBB", "Bloomberg", "Architecture"]
        },
        {
          id: "seed-ai-4",
          title: "10 大投資／交易開源 GitHub 工具清單",
          type: "List",
          url: "",
          date: "2026-12-24",
          summary: "收錄 Kronos、Hummingbot、NautilusTrader、TradingAgents、Microsoft RD-Agent、CCXT、OpenBB、Freqtrade、AI Hedge Fund、Daily Stock Analysis。",
          tags: ["Open Source", "OpenBB", "Trading"]
        }
      ]
    },
    {
      id: "articulation",
      floor: "01",
      code: "01 | 自我進修學院",
      name: "自我進修學院",
      expertName: "地理學家",
      svgKey: "owl",
      greeting: "清晰的結構勝過華麗的辭藻。今天想翻閱哪一本百科全書？",
      specialties: ["演講表達", "溝通結構", "寫作框架", "說服力訓練"],
      files: []
    },
    {
      id: "philosophy",
      floor: "03",
      code: "03 | 靈感與思維",
      name: "靈感與思維",
      expertName: "小狐狸",
      svgKey: "fox",
      greeting: "用心才能看清本質。在雜訊之中，我們專注於長期不變的第一性原理。",
      specialties: ["哲學閱讀", "思維模型", "決策日誌", "閱讀清單"],
      files: []
    },
    {
      id: "trading",
      floor: "05",
      code: "05 | 投資教練・市場訓練場",
      name: "投資教練・市場訓練場",
      expertName: "國王",
      svgKey: "bear",
      greeting: "市場永遠是對的，但執行紀律與規則掌握在我們手中。",
      specialties: ["Wyckoff & Weinstein", "關鍵買賣點 / HK90s", "黃金 XAU/USD", "vectorbt / DuckDB"],
      files: [
        {
          id: "seed-tr-1",
          title: "六席 AI 對沖基金架構（職責分離與自主策略發現指南）",
          type: "Architecture",
          url: "",
          date: "2026-12-24",
          summary: "定義六席 AI 代理的職責分離、風控閘門與自主策略驗證循環。",
          tags: ["AI Hedge Fund", "Trading", "Architecture"]
        },
        {
          id: "seed-tr-2",
          title: "GS-001 × 關鍵買賣點｜反証回測與人機操練網頁架構規格書 v1.0",
          type: "Spec",
          url: "",
          date: "2026-12-24",
          summary: "結合 Adam Grimes《關鍵買賣點》與反証回測機制的人機操練系統規格。",
          tags: ["GS-001", "Backtest", "Spec"]
        }
      ]
    },
    {
      id: "tax",
      floor: "07",
      code: "07 | 預留空間",
      name: "預留空間",
      expertName: "沙漠小蛇",
      svgKey: "cat",
      greeting: "這是靈感孵化與沉靜轉折之地，隨時等待新的故事展開。",
      specialties: ["跨國稅務營運", "BEPS Pillar Two", "全球法遵合規", "Tax Tech 自動化"],
      files: []
    },
    {
      id: "wealth",
      floor: "06",
      code: "06 | 財富總部・資產配置",
      name: "財富總部・資產配置",
      expertName: "商人",
      svgKey: "penguin",
      greeting: "歡迎查閱星星資產總帳本。穩健的現金流與風險控管，是所有自由的底氣。",
      specialties: ["個人資產配置", "現金流管理", "Wealth Command Centre", "風險控管"],
      files: []
    },
    {
      id: "career-brand",
      floor: "04",
      code: "04 | 個人職涯 Studio",
      name: "個人職涯 Studio",
      expertName: "點燈人",
      svgKey: "shiba",
      greeting: "守住每一盞燈，你的專案與實戰成果就是最強的個人品牌名片。",
      specialties: ["職涯規劃", "5 大全端 PWA 作品集", "個人品牌定位", "演講與專案成果"],
      files: [
        {
          id: "seed-cb-1",
          title: "AI 與全端應用開發作品集及技術成就紀錄（2026）",
          type: "Portfolio",
          url: "",
          date: "2026-12-24",
          summary: "彙整 5 大全端 PWA 專案成果，以及與 Tax Tech 領域的商業價值對應。",
          tags: ["Portfolio", "PWA", "Tax Tech"]
        }
      ]
    },
    {
      id: "australia",
      floor: "08",
      code: "08 | 旅遊與世界探索",
      name: "旅遊與世界探索",
      expertName: "飛行員",
      svgKey: "kangaroo",
      greeting: "飛行帽與護目鏡已準備好。隨時記錄世界航線與探索故事。",
      specialties: ["澳洲移居規劃", "墨爾本社區研究", "生活成本比較", "跨境調職準備"],
      files: []
    },
    {
      id: "travel-life",
      floor: "09",
      code: "09 | 資訊雷達站",
      name: "資訊雷達站",
      expertName: "天文學家",
      svgKey: "redpanda",
      greeting: "望遠鏡已對準星空。今天想探索哪一項新情報或生活發現？",
      specialties: ["旅行行程與評級", "食好西地圖", "抵買情報局", "週末去邊度"],
      files: []
    }
  ];

  /* =========================================================
     State Management (localStorage via services/storage.js)
     ========================================================= */
  const OLD_EXPERT_NAMES = new Set([
    "小智機械人", "博士貓頭鷹", "禪意小狐狸", "交易員小熊",
    "軍師貓咪", "管家企鵝", "經紀人柴犬", "墨爾本袋鼠", "探險家小熊貓",
    "沉睡小貓", "旅行者小王子"
  ]);

  function hydrateState(parsed) {
    parsed.rooms.forEach((r) => {
      const def = DEFAULT_ROOMS.find((d) => d.id === r.id);
      if (
        def && (
          OLD_EXPERT_NAMES.has(r.expertName) ||
          /^[123]\/F$/.test(r.floor || "") ||
          (r.id === "ai-lab" && r.expertName === "飛行員")
        )
      ) {
        r.floor = def.floor;
        r.code = def.code;
        r.name = def.name;
        r.expertName = def.expertName;
        r.greeting = def.greeting;
      }
      if (!Array.isArray(r.books) || r.books.length === 0) {
        const bp = getDefaultBooksForRoom(r.id);
        if (bp.length > 0) r.books = bp;
      }
      if (!Array.isArray(r.files)) r.files = [];
    });
    if (!Array.isArray(parsed.wealthInbox)) {
      parsed.wealthInbox = deepClone(DEFAULT_WEALTH_INBOX);
    }
    if (!Array.isArray(parsed.calendarEvents)) {
      parsed.calendarEvents = [];
    }
    if (typeof parsed.gcalClientId !== "string") {
      parsed.gcalClientId = "";
    }
    return parsed;
  }

  let state = null;
  let activeRoomId = null;
  let activeFloor = null; // null = Full 3-Level Villa View; '3/F' | '2/F' | '1/F' = Zoomed Floor View
  let themeMode = safeGetStorage(THEME_KEY) || "auto";
  state = loadState();

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    try {
      const raw = safeGetStorage(STORAGE_KEY) || safeGetStorage("virtual_villa_hq_v1");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.rooms) && parsed.rooms.length === 9) {
          return hydrateState(parsed);
        }
      }
    } catch (_) {
      // Fallback to seed data
    }
    const seed = hydrateState({
      rooms: deepClone(DEFAULT_ROOMS),
      wealthInbox: deepClone(DEFAULT_WEALTH_INBOX),
      lastSync: formatTimestamp(new Date())
    });
    safeSetStorage(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }

  function saveState(nextState = state) {
    state = nextState;
    state.lastSync = formatTimestamp(new Date());
    safeSetStorage(STORAGE_KEY, JSON.stringify(state));
  }

  function formatTimestamp(date) {
    const pad = (n) => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }

  function todayDateStr() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  /* =========================================================
     Day / Night Cycle & Stars
     ========================================================= */
  function initStars() {
    const field = document.getElementById("starsField");
    if (!field) return;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 64; i++) {
      const star = document.createElement("span");
      star.className = "star";
      const size = Math.random() < 0.25 ? 3 : 2;
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;
      star.style.left = `${Math.random() * 100}%`;
      star.style.top = `${Math.random() * 58}%`;
      star.style.animationDelay = `${(Math.random() * 3).toFixed(2)}s`;
      frag.appendChild(star);
    }
    field.appendChild(frag);
  }

  function resolveEffectiveTheme(mode) {
    if (mode !== "auto") return mode;
    const hour = new Date().getHours();
    if (hour >= 6 && hour < 18) return "day";
    if (hour >= 18 && hour < 20) return "dusk";
    return "night";
  }

  function applyTheme() {
    const effective = resolveEffectiveTheme(themeMode);
    document.body.setAttribute("data-theme", effective);

    const modeLabels = {
      day: "日間模式",
      dusk: "黃昏模式",
      night: "夜間模式"
    };
    const labelEl = document.getElementById("activeModeLabel");
    if (labelEl) {
      labelEl.textContent = themeMode === "auto" ? `自動・${modeLabels[effective]}` : modeLabels[effective];
    }

    document.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.mode === themeMode);
    });

    const isNight = effective === "night";
    document.querySelectorAll(".pet-actor").forEach((pet) => {
      pet.classList.toggle("sleeping", isNight);
    });
    if (window.villa3d && typeof window.villa3d.setTheme === "function") {
      window.villa3d.setTheme(effective);
    }
  }

  function updateClock() {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const clockEl = document.getElementById("liveClockLabel");
    if (clockEl) {
      clockEl.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
    }
    if (themeMode === "auto") {
      applyTheme();
    }
  }

  /* =========================================================
     Render Villa Floors & Rooms
     ========================================================= */
  function renderVilla() {
    const container = document.getElementById("villaFloors");
    container.innerHTML = "";
    const query = document.getElementById("globalSearch").value.trim().toLowerCase();
    let matchedRoomsCount = 0;

    FLOORS_META.forEach((fm) => {
      const floorRooms = state.rooms.filter((r) => r.floor === fm.level);
      const floorEl = document.createElement("div");
      floorEl.className = "villa-floor";

      const badge = document.createElement("div");
      badge.className = "floor-badge";
      badge.innerHTML = `<span>${fm.level}</span><small>${fm.subtitle}</small>`;
      floorEl.appendChild(badge);

      floorRooms.forEach((room, idx) => {
        const isMatch = query ? roomMatchesQuery(room, query) : false;
        if (isMatch) matchedRoomsCount++;

        const card = document.createElement("button");
        card.type = "button";
        card.className = "room-card";
        card.dataset.roomId = room.id;
        if (query) {
          card.classList.add(isMatch ? "search-match" : "search-dimmed");
        }

        card.innerHTML = `
          <div class="room-lamp-glow"></div>
          <div class="room-pendant"></div>
          <div class="room-head">
            <div class="room-meta">
              <span class="room-code">${escapeHtml(room.code)}</span>
              <h3 class="room-name">${escapeHtml(room.name)}</h3>
            </div>
            <span class="room-file-badge" title="已儲存文件數">${room.files.length}</span>
          </div>
          <div class="room-interior">
            <div class="expert-wrap" aria-hidden="true">${EXPERT_SVGS[room.svgKey] || ""}</div>
            <div class="room-decor">
              <span class="room-tag-label">${escapeHtml(room.expertName)}</span>
              ${INDOOR_PLANT_SVG}
            </div>
          </div>
          <div class="room-floor-wood"></div>
        `;

        card.addEventListener("click", () => openDrawer(room.id));
        floorEl.appendChild(card);

        if (idx < 2) {
          const stair = document.createElement("div");
          stair.className = "stairwell";
          stair.setAttribute("aria-hidden", "true");
          floorEl.appendChild(stair);
        }
      });

      container.appendChild(floorEl);
    });

    updateStats(query, matchedRoomsCount);
    renderQuickDock();
  }

  function renderQuickDock() {
    const dock = document.getElementById("quickDock");
    if (!dock) return;
    dock.innerHTML = state.rooms
      .map(
        (r) => `
          <button type="button" class="dock-pill ${activeRoomId === r.id ? "active" : ""}" data-dock-room="${r.id}">
            <span class="dock-dot"></span>
            <span>${escapeHtml(r.expertName)}</span>
          </button>
        `
      )
      .join("");
    dock.querySelectorAll(".dock-pill").forEach((btn) => {
      btn.addEventListener("click", () => openDrawer(btn.dataset.dockRoom));
    });
  }

  function roomMatchesQuery(room, query) {
    const haystack = [
      room.code,
      room.name,
      room.expertName,
      ...room.specialties,
      ...(room.books || []).flatMap((b) => [b.title, b.description || ""]),
      ...room.files.flatMap((f) => [f.title, f.summary, f.type, ...(f.tags || [])])
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(query);
  }

  function getRoomCountsMap() {
    const map = {};
    state.rooms.forEach((r) => { map[r.id] = r.files.length; });
    return map;
  }

  function syncRoomGrowth3D() {
    if (window.villa3d && typeof window.villa3d.updateRoomGrowth === "function") {
      window.villa3d.updateRoomGrowth(getRoomCountsMap());
    }
  }

  function jumpToSearchRoom(roomId) {
    const pop = document.getElementById("searchPopover");
    if (pop) pop.hidden = true;
    openDrawer(roomId);
  }

  function updateStats(query, matchedRoomsCount) {
    const totalFiles = state.rooms.reduce((sum, r) => sum + r.files.length, 0);
    document.getElementById("statRooms").textContent = String(state.rooms.length);
    document.getElementById("statFiles").textContent = String(totalFiles);
    document.getElementById("statLastSync").textContent = state.lastSync || "尚未同步";

    const summaryEl = document.getElementById("searchSummary");
    const resultsEl = document.getElementById("searchResultsList");
    const matchedRooms = query ? state.rooms.filter((r) => roomMatchesQuery(r, query)) : [];

    if (query) {
      summaryEl.hidden = false;
      if (matchedRooms.length === 1) {
        summaryEl.textContent = `符合「${query}」：1 個房間 →`;
        summaryEl.onclick = () => jumpToSearchRoom(matchedRooms[0].id);
        if (resultsEl) { resultsEl.hidden = true; resultsEl.innerHTML = ""; }
      } else if (matchedRooms.length > 1) {
        summaryEl.textContent = `符合「${query}」：${matchedRooms.length} 個房間（點選跳轉）`;
        summaryEl.onclick = () => jumpToSearchRoom(matchedRooms[0].id);
        if (resultsEl) {
          resultsEl.hidden = false;
          resultsEl.innerHTML = matchedRooms.map((r) => {
            const matchCount = r.files.filter((f) => `${f.title} ${f.summary} ${f.type} ${(f.tags || []).join(" ")}`.toLowerCase().includes(query)).length;
            return `<button type="button" class="search-result-item" data-jump-room="${r.id}">
              <span class="sr-title">${escapeHtml(r.floor)} · ${escapeHtml(r.name)}（${escapeHtml(r.expertName)}）</span>
              <span class="sr-sub">${matchCount > 0 ? `${matchCount} 份符合筆記` : "角色／專長符合"} →</span>
            </button>`;
          }).join("");
          resultsEl.querySelectorAll(".search-result-item").forEach((btn) => {
            btn.addEventListener("click", () => jumpToSearchRoom(btn.dataset.jumpRoom));
          });
        }
      } else {
        summaryEl.textContent = `找不到符合「${query}」的房間`;
        summaryEl.onclick = null;
        if (resultsEl) { resultsEl.hidden = true; resultsEl.innerHTML = ""; }
      }
      if (window.villa3d && typeof window.villa3d.highlightRooms === "function") {
        window.villa3d.highlightRooms(matchedRooms.map((r) => r.id));
      }
    } else {
      summaryEl.hidden = true;
      summaryEl.onclick = null;
      if (resultsEl) { resultsEl.hidden = true; resultsEl.innerHTML = ""; }
      if (window.villa3d && typeof window.villa3d.highlightRooms === "function") {
        window.villa3d.highlightRooms([]);
      }
    }
    syncRoomGrowth3D();
  }

  /* =========================================================
     Glassmorphism Expert Report Drawer
     ========================================================= */
  let roomViewMode = "room";

  function setRoomViewMode(mode) {
    roomViewMode = mode === "list" ? "list" : "room";
    const interiorEl = document.getElementById("roomInteriorView");
    const listEl = document.getElementById("roomListView");
    if (interiorEl) interiorEl.hidden = roomViewMode !== "room";
    if (listEl) listEl.hidden = roomViewMode !== "list";
    document.querySelectorAll(".rv-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.roomView === roomViewMode);
    });
  }

  /* =========================================================
     3D Glass Voxel Figurine Image Slots (Front-facing PNGs)
     Drop transparent PNGs into public/assets/decor/<room-id>/
     ========================================================= */
  const SHELF_DECOR_IMAGES = {
    "ai-lab": [],
    articulation: [
      { file: "owl-figurine.png", alt: "博士貓頭鷹 3D 玻璃公仔" }
    ],
    philosophy: [
      { file: "fox-figurine.png", alt: "禪意小狐狸 3D 玻璃公仔" }
    ],
    trading: [
      { file: "bear-figurine.png", alt: "溫潤琥珀淡黃玻璃 交易員小熊" },
      { file: "coin-stand.png", alt: "柔和小金幣座" }
    ],
    tax: [
      { file: "cat-figurine.png", alt: "軍師貓咪 3D 玻璃公仔" }
    ],
    wealth: [
      { file: "penguin-figurine.png", alt: "低飽和深藍與磨砂白 管家企鵝" },
      { file: "mini-vault.png", alt: "柔和小金庫" }
    ],
    "career-brand": [
      { file: "shiba-figurine.png", alt: "溫柔暖柴犬色 經紀人柴犬" },
      { file: "glass-trophy.png", alt: "磨砂玻璃獎座" }
    ],
    australia: [
      { file: "koala-figurine.png", alt: "澳洲樹熊 3D 玻璃公仔" }
    ],
    "travel-life": [
      { file: "redpanda-figurine.png", alt: "探險家小熊貓 3D 玻璃公仔" }
    ]
  };

  function renderRoomInterior(room) {
    const shelf = document.getElementById("roomBookshelf");
    const board = document.getElementById("roomMemoBoard");
    const selPanel = document.getElementById("roomSelectionPanel");
    const envBtn = document.getElementById("wealthEnvelopeBtn");
    if (!shelf || !board) return;
    if (selPanel) selPanel.hidden = true;

    // Wealth HQ glowing unread envelope (always pinned at top-right header)
    if (envBtn) {
      const isWealth = room.id === "wealth";
      envBtn.hidden = !isWealth;
      if (isWealth) {
        const unreadCount = (state.wealthInbox || []).filter((it) => !it.done).length;
        envBtn.classList.toggle("has-unread", unreadCount > 0);
        const badge = envBtn.querySelector(".env-badge");
        if (badge) {
          badge.textContent = String(unreadCount);
          badge.hidden = unreadCount === 0;
        }
        envBtn.onclick = () => openEnvelopeModal();
      }
    }

    const spinePalette = ["#334a66", "#7a3b3e", "#9e8562", "#47545e", "#4d6448", "#5f4c69"];
    shelf.innerHTML = "";

    const books = Array.isArray(room.books) ? room.books : [];
    books.forEach((book, i) => {
      const wrap = document.createElement("div");
      wrap.className = "book-spine-wrap";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "book-spine" + (book.url ? " is-bound" : "");
      btn.style.background = book.color || spinePalette[i % spinePalette.length];
      btn.style.height = `${96 + (i % 3) * 12}px`;
      btn.title = book.url
        ? `${book.title} — 點擊開啟已綁定連結`
        : book.isAppPortfolio
          ? `${book.title} — 點擊開啟 App 卡片牆`
          : `${book.title} — 尚未綁定連結，點擊設定`;

      const countText = book.isAppPortfolio
        ? `${(book.apps || []).length}`
        : book.url ? "LINK" : "+";

      btn.innerHTML = `
        ${book.url ? `<span class="book-bound-dot" aria-label="已綁定連結"></span>` : ""}
        <span class="book-spine-title">${escapeHtml(book.title)}</span>
        <span class="book-spine-count">${escapeHtml(countText)}</span>
      `;
      btn.addEventListener("click", () => {
        if (book.isAppPortfolio) {
          openAppPortfolioPanel(room, book);
        } else if (book.url && book.url.trim()) {
          window.open(book.url.trim(), "_blank", "noopener,noreferrer");
        } else {
          openBookModal(room, book);
        }
      });

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "book-edit-trigger";
      editBtn.title = "重新命名或綁定連結";
      editBtn.setAttribute("aria-label", `編輯 ${book.title}`);
      editBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`;
      editBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openBookModal(room, book);
      });

      wrap.appendChild(btn);
      wrap.appendChild(editBtn);
      shelf.appendChild(wrap);
    });

    // "＋ 新增書本" dashed book slot (available in ALL rooms)
    const addBookBtn = document.createElement("button");
    addBookBtn.type = "button";
    addBookBtn.className = "book-spine book-add-slot";
    addBookBtn.style.height = "96px";
    addBookBtn.title = "新增書本 / 資料夾";
    addBookBtn.innerHTML = `<span class="book-add-plus">+</span><span class="book-spine-title">新增書本</span>`;
    addBookBtn.addEventListener("click", () => openBookModal(room, null));
    shelf.appendChild(addBookBtn);

    // Dynamic 3D glass voxel figurine PNG slots on right side of shelf
    const decorList = SHELF_DECOR_IMAGES[room.id] || [];
    if (decorList.length > 0) {
      const decorWrap = document.createElement("div");
      decorWrap.className = "shelf-decor-group";
      decorList.forEach((item) => {
        const img = document.createElement("img");
        img.className = "shelf-figurine";
        img.src = `./public/assets/decor/${room.id}/${item.file}`;
        img.alt = item.alt || "";
        img.loading = "lazy";
        img.addEventListener("error", () => {
          img.style.display = "none";
        });
        decorWrap.appendChild(img);
      });
      shelf.appendChild(decorWrap);
    }

    const activeQuery = (document.getElementById("globalSearch").value || "").trim().toLowerCase();
    const matchedFiles = [];
    const sortedFiles = [...room.files].sort((a, b) => (b.date || "").localeCompare(a.date || "")).slice(0, 8);

    board.innerHTML = "";
    if (sortedFiles.length === 0) {
      board.innerHTML = `<div class="empty-files" style="grid-column:1/-1;">尚未貼上任何 Memo 便條紙</div>`;
    } else {
      sortedFiles.forEach((f, idx) => {
        const deg = [-2, 1.5, -1, 2, -1.5][idx % 5];
        const isMatch = activeQuery && `${f.title} ${f.summary} ${f.type} ${(f.tags || []).join(" ")}`.toLowerCase().includes(activeQuery);
        if (isMatch) matchedFiles.push(f);
        const note = document.createElement("button");
        note.type = "button";
        note.className = "memo-note" + (isMatch ? " search-match" : "");
        note.style.transform = `rotate(${deg}deg)`;
        note.innerHTML = `
          <span class="memo-note-type">${escapeHtml(f.type || "Note")}</span>
          <span class="memo-note-title">${escapeHtml(f.title)}</span>
          <span class="memo-note-date">${escapeHtml(f.date || "")}</span>
        `;
        note.addEventListener("click", () => openArticleModal(room, f));
        board.appendChild(note);
      });
    }

    if (activeQuery && matchedFiles.length > 0) {
      openSelPanel(`搜尋結果「${activeQuery}」（${matchedFiles.length} 份）`, matchedFiles);
    }
  }

  /* =========================================================
     Memo Article Reader Modal (simple Markdown rendering)
     ========================================================= */
  let activeArticleCtx = null;

  function renderSimpleMarkdown(text) {
    const safe = escapeHtml(text || "");
    const lines = safe.split(/\r?\n/);
    return lines.map((line) => {
      if (line.startsWith("### ")) return `<h4>${line.slice(4)}</h4>`;
      if (line.startsWith("## ")) return `<h3>${line.slice(3)}</h3>`;
      if (line.startsWith("# ")) return `<h3>${line.slice(2)}</h3>`;
      if (line.startsWith("- ") || line.startsWith("* ")) return `<div class="md-bullet">&bull; ${line.slice(2)}</div>`;
      const formatted = line
        .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
        .replace(/`([^`]+)`/g, "<code>$1</code>");
      return formatted.trim() === "" ? "<br/>" : `<p>${formatted}</p>`;
    }).join("");
  }

  function openArticleModal(room, file) {
    activeArticleCtx = { room, file };
    const modal = document.getElementById("articleModal");
    const backdrop = document.getElementById("articleModalBackdrop");
    if (!modal || !backdrop) return;
    document.getElementById("articleTypeBadge").textContent = file.type || "Note";
    document.getElementById("articleDate").textContent = file.date || "";
    document.getElementById("articleModalTitle").textContent = file.title || "";
    const content = file.content || file.summary || "（此筆記尚未填寫詳細內文）";
    document.getElementById("articleBody").innerHTML = renderSimpleMarkdown(content);
    const urlBtn = document.getElementById("articleOpenUrlBtn");
    if (urlBtn) {
      if (file.url && file.url.trim()) {
        urlBtn.href = file.url.trim();
        urlBtn.hidden = false;
      } else {
        urlBtn.hidden = true;
      }
    }
    if (file.isRead !== true) {
      file.isRead = true;
      saveState();
      if (typeof window.refreshVillaUnreadBadge === "function") window.refreshVillaUnreadBadge();
    }
    const readToggleBtn = document.getElementById("articleToggleReadBtn");
    if (readToggleBtn) {
      readToggleBtn.textContent = file.isRead ? "標記未讀" : "標記已讀";
      readToggleBtn.onclick = () => {
        file.isRead = !file.isRead;
        readToggleBtn.textContent = file.isRead ? "標記未讀" : "標記已讀";
        saveState();
        if (typeof window.refreshVillaUnreadBadge === "function") window.refreshVillaUnreadBadge();
        showToast(file.isRead ? "已標記為已讀" : "已標記為未讀");
      };
    }
    backdrop.hidden = false;
    modal.hidden = false;
  }

  function closeArticleModal() {
    const modal = document.getElementById("articleModal");
    const backdrop = document.getElementById("articleModalBackdrop");
    if (modal) modal.hidden = true;
    if (backdrop) backdrop.hidden = true;
    activeArticleCtx = null;
  }

  /* =========================================================
     Book Edit / Create / Bind Google Drive Link Modal
     ========================================================= */
  let editingBookCtx = null;
  let selectedBookColor = "#334a66";

  function syncBookColorSwatches(color) {
    selectedBookColor = color || "#334a66";
    document.querySelectorAll(".book-color-swatch").forEach((sw) => {
      sw.classList.toggle("active", sw.dataset.color === selectedBookColor);
    });
  }

  function openBookModal(room, book) {
    editingBookCtx = { room, book };
    const modal = document.getElementById("bookModal");
    const backdrop = document.getElementById("bookModalBackdrop");
    if (!modal || !backdrop) return;
    document.getElementById("bookModalTitle").textContent = book ? "編輯書本 / 綁定 Google Drive 連結" : "新增書本 / 資料夾";
    document.getElementById("bookTitleInput").value = book ? (book.title || "") : "";
    document.getElementById("bookUrlInput").value = book ? (book.url || "") : "";
    document.getElementById("bookDescInput").value = book ? (book.description || "") : "";
    syncBookColorSwatches(book && book.color ? book.color : "#334a66");
    const openLinkBtn = document.getElementById("bookOpenLinkBtn");
    if (openLinkBtn) openLinkBtn.hidden = !(book && book.url && book.url.trim());
    backdrop.hidden = false;
    modal.hidden = false;
  }

  function closeBookModal() {
    const modal = document.getElementById("bookModal");
    const backdrop = document.getElementById("bookModalBackdrop");
    if (modal) modal.hidden = true;
    if (backdrop) backdrop.hidden = true;
    editingBookCtx = null;
  }

  function openAppPortfolioPanel(room, book) {
    const panel = document.getElementById("roomSelectionPanel");
    const list = document.getElementById("selPanelList");
    const headTitle = document.getElementById("selPanelTitle");
    if (!panel || !list) return;
    headTitle.textContent = `${book.title} · App Portfolio（${(book.apps || []).length}）`;
    const apps = book.apps || [];
    list.innerHTML = `
      <div class="app-portfolio-grid">
        ${apps.length === 0
          ? `<div class="empty-files" style="grid-column:1/-1;">尚未新增任何 AI App。下方可直接新增你的作品卡片。</div>`
          : apps.map((a, idx) => `
              <div class="app-card">
                <div class="app-card-head">
                  <strong>${escapeHtml(a.name)}</strong>
                  <button type="button" class="icon-btn app-del-btn" data-app-idx="${idx}" aria-label="刪除">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
                  </button>
                </div>
                <p>${escapeHtml(a.summary || "")}</p>
                ${a.url ? `<a href="${escapeHtml(a.url)}" target="_blank" rel="noopener noreferrer" class="text-btn">開啟 App →</a>` : ""}
              </div>
            `).join("")}
      </div>
      <form id="addAppInlineForm" class="quick-form" style="margin-top:10px;">
        <div class="form-row two-col">
          <input type="text" id="newAppName" placeholder="App 名稱" required />
          <input type="url" id="newAppUrl" placeholder="網址 https://... (選填)" />
        </div>
        <div class="form-row">
          <input type="text" id="newAppSummary" placeholder="簡短簡介" />
        </div>
        <button type="submit" class="primary-btn">新增 App 卡片</button>
      </form>
    `;
    list.querySelectorAll(".app-del-btn").forEach((del) => {
      del.addEventListener("click", () => {
        const idx = Number(del.dataset.appIdx);
        book.apps.splice(idx, 1);
        saveState();
        openAppPortfolioPanel(room, book);
        renderRoomInterior(room);
      });
    });
    const form = list.querySelector("#addAppInlineForm");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = list.querySelector("#newAppName").value.trim();
        const url = list.querySelector("#newAppUrl").value.trim();
        const summary = list.querySelector("#newAppSummary").value.trim();
        if (!name) return;
        if (!Array.isArray(book.apps)) book.apps = [];
        book.apps.push({ id: `app-${Date.now()}`, name, url, summary });
        saveState();
        openAppPortfolioPanel(room, book);
        renderRoomInterior(room);
      });
    }
    panel.hidden = false;
  }

  /* =========================================================
     Wealth HQ Unread Envelope Modal (Daily Consolidated Digest)
     ========================================================= */
  function openEnvelopeModal() {
    const modal = document.getElementById("envelopeModal");
    const backdrop = document.getElementById("envelopeModalBackdrop");
    if (!modal || !backdrop) return;
    renderEnvelopeModal();
    backdrop.hidden = false;
    modal.hidden = false;
  }

  function closeEnvelopeModal() {
    const modal = document.getElementById("envelopeModal");
    const backdrop = document.getElementById("envelopeModalBackdrop");
    if (modal) modal.hidden = true;
    if (backdrop) backdrop.hidden = true;
    const room = state.rooms.find((r) => r.id === activeRoomId);
    if (room) renderRoomInterior(room);
  }

  function renderEnvelopeModal() {
    const wealthRoom = state.rooms.find((r) => r.id === "wealth");
    const reportBook = wealthRoom && wealthRoom.books ? wealthRoom.books.find((b) => b.id === "w-report") : null;
    const reportBox = document.getElementById("envReportShortcut");
    if (reportBox) {
      if (reportBook && reportBook.url && reportBook.url.trim()) {
        reportBox.innerHTML = `<a href="${escapeHtml(reportBook.url.trim())}" target="_blank" rel="noopener noreferrer" class="primary-btn" style="display:inline-flex;align-items:center;justify-content:center;text-decoration:none;width:100%;">開啟今日 Report 資料夾 →</a>`;
      } else {
        reportBox.innerHTML = `<button type="button" class="ghost-btn" id="envBindReportBtn" style="width:100%;">尚未綁定 Report 連結 · 點擊綁定</button>`;
        const b = document.getElementById("envBindReportBtn");
        if (b && wealthRoom && reportBook) {
          b.onclick = () => {
            closeEnvelopeModal();
            openBookModal(wealthRoom, reportBook);
          };
        }
      }
    }

    const listEl = document.getElementById("envChecklist");
    if (!listEl) return;
    const items = state.wealthInbox || [];
    if (items.length === 0) {
      listEl.innerHTML = `<div class="empty-files">目前沒有待處理的 Data 截圖或檔案。</div>`;
    } else {
      listEl.innerHTML = items.map((it, idx) => `
        <div class="inbox-row ${it.done ? "is-done" : ""}">
          <label class="inbox-check">
            <input type="checkbox" data-inbox-idx="${idx}" ${it.done ? "checked" : ""} />
            <span>${escapeHtml(it.text)}</span>
          </label>
          <button type="button" class="icon-btn inbox-del-btn" data-inbox-del="${idx}" aria-label="刪除">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>
      `).join("");
      listEl.querySelectorAll("input[data-inbox-idx]").forEach((cb) => {
        cb.addEventListener("change", () => {
          const i = Number(cb.dataset.inboxIdx);
          state.wealthInbox[i].done = cb.checked;
          saveState();
          renderEnvelopeModal();
          const room = state.rooms.find((r) => r.id === activeRoomId);
          if (room) renderRoomInterior(room);
        });
      });
      listEl.querySelectorAll("button[data-inbox-del]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const i = Number(btn.dataset.inboxDel);
          state.wealthInbox.splice(i, 1);
          saveState();
          renderEnvelopeModal();
          const room = state.rooms.find((r) => r.id === activeRoomId);
          if (room) renderRoomInterior(room);
        });
      });
    }
  }

  function openSelPanel(title, files) {
    const panel = document.getElementById("roomSelectionPanel");
    const list = document.getElementById("selPanelList");
    const headTitle = document.getElementById("selPanelTitle");
    if (!panel || !list) return;
    headTitle.textContent = title;
    list.innerHTML = "";
    files.forEach((file) => {
      const card = document.createElement("article");
      card.className = "file-card";
      const titleHtml = file.url
        ? `<a href="${escapeAttr(file.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(file.title)}</a>`
        : escapeHtml(file.title);
      card.innerHTML = `
        <div class="file-card-top">
          <span class="file-type-pill">${escapeHtml(file.type || "Note")}</span>
          <div class="file-card-actions">
            <button type="button" class="icon-btn edit-file-btn" title="編輯">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20h9M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
            </button>
            <button type="button" class="icon-btn delete-file-btn" title="刪除">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>
            </button>
          </div>
        </div>
        <h4 class="file-title">${titleHtml}</h4>
        ${file.summary ? `<p class="file-summary">${escapeHtml(file.summary)}</p>` : ""}
      `;
      card.querySelector(".edit-file-btn").addEventListener("click", () => {
        setRoomViewMode("list");
        startEditFile(file);
      });
      card.querySelector(".delete-file-btn").addEventListener("click", () => deleteFile(file.id));
      list.appendChild(card);
    });
    panel.hidden = false;
  }

  function openDrawer(roomId) {
    activeRoomId = roomId;
    if (window.villa3d && typeof window.villa3d.focusRoom === "function") {
      window.villa3d.focusRoom(roomId);
    }
    setRoomViewMode("room");
    resetFileForm();
    renderDrawerContent();
    renderQuickDock();
    document.getElementById("drawerBackdrop").hidden = false;
    const drawer = document.getElementById("reportDrawer");
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
  }

  function closeDrawer() {
    activeRoomId = null;
    renderQuickDock();
    document.getElementById("drawerBackdrop").hidden = true;
    const drawer = document.getElementById("reportDrawer");
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    if (window.villa3d && typeof window.villa3d.focusCamera === "function") {
      window.villa3d.focusCamera("all");
    }
  }

  function renderDrawerContent() {
    const room = state.rooms.find((r) => r.id === activeRoomId);
    if (!room) return;

    document.getElementById("drawerAvatar").innerHTML = EXPERT_SVGS[room.svgKey] || "";
    document.getElementById("drawerCode").textContent = `${room.floor} · ${room.code}`;
    document.getElementById("drawerTitle").textContent = room.name;
    document.getElementById("drawerExpertName").textContent = `駐守專家：${room.expertName}`;
    const speakerEl = document.getElementById("dialogueSpeakerName");
    if (speakerEl) speakerEl.textContent = room.expertName;
    document.getElementById("drawerGreeting").textContent = `「${room.greeting}」`;

    const specContainer = document.getElementById("drawerSpecialty");
    specContainer.innerHTML = room.specialties
      .map((s) => `<span class="specialty-chip">${escapeHtml(s)}</span>`)
      .join("");

    renderRoomInterior(room);

    // Latest update
    const sorted = [...room.files].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    if (sorted.length > 0) {
      document.getElementById("drawerLatestDate").textContent = sorted[0].date || "近期更新";
      document.getElementById("drawerLatestSummary").textContent = sorted[0].title;
    } else {
      document.getElementById("drawerLatestDate").textContent = "尚無更新紀錄";
      document.getElementById("drawerLatestSummary").textContent = "可透過下方表單新增筆記，或使用「Markdown 同步」批次匯入。";
    }

    // Files list
    const query = document.getElementById("globalSearch").value.trim().toLowerCase();
    document.getElementById("drawerFileCount").textContent = String(room.files.length);
    const listEl = document.getElementById("drawerFilesList");

    if (room.files.length === 0) {
      listEl.innerHTML = `<div class="empty-files">此房間目前沒有已儲存的文件。</div>`;
      return;
    }

    listEl.innerHTML = "";
    room.files.forEach((file) => {
      const card = document.createElement("article");
      const fileHaystack = `${file.title} ${file.summary} ${file.type} ${(file.tags || []).join(" ")}`.toLowerCase();
      card.className = "file-card" + (query && fileHaystack.includes(query) ? " match" : "");

      const titleHtml = file.url
        ? `<a href="${escapeAttr(file.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(file.title)}</a>`
        : escapeHtml(file.title);

      const tagsHtml = (file.tags || [])
        .map((t) => `<span class="file-tag">${escapeHtml(t)}</span>`)
        .join("");

      card.innerHTML = `
        <div class="file-card-top">
          <span class="file-type-pill">${escapeHtml(file.type || "Note")}</span>
          <div class="file-card-actions">
            <button type="button" class="icon-btn edit-file-btn" title="編輯">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 20h9M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/>
              </svg>
            </button>
            <button type="button" class="icon-btn delete-file-btn" title="刪除">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>
              </svg>
            </button>
          </div>
        </div>
        <h4 class="file-title">${titleHtml}</h4>
        ${file.summary ? `<p class="file-summary">${escapeHtml(file.summary)}</p>` : ""}
        <div class="file-footer">
          <div class="file-tags">${tagsHtml}</div>
          <span class="file-date">${escapeHtml(file.date || "")}</span>
        </div>
      `;

      card.querySelector(".edit-file-btn").addEventListener("click", () => startEditFile(file));
      card.querySelector(".delete-file-btn").addEventListener("click", () => deleteFile(file.id));
      listEl.appendChild(card);
    });
  }

  function startEditFile(file) {
    document.getElementById("editFileId").value = file.id;
    document.getElementById("fileTitleInput").value = file.title || "";
    document.getElementById("fileTypeInput").value = file.type || "Note";
    document.getElementById("fileDateInput").value = file.date || todayDateStr();
    document.getElementById("fileUrlInput").value = file.url || "";
    document.getElementById("fileSummaryInput").value = file.summary || "";
    document.getElementById("fileTagsInput").value = (file.tags || []).join(", ");
    document.getElementById("formModeTitle").textContent = "編輯紀錄";
    document.getElementById("saveBtnLabel").textContent = "更新紀錄";
    document.getElementById("cancelEditBtn").hidden = false;
    document.getElementById("fileTitleInput").focus();
  }

  function resetFileForm() {
    document.getElementById("fileForm").reset();
    document.getElementById("editFileId").value = "";
    document.getElementById("fileDateInput").value = todayDateStr();
    document.getElementById("formModeTitle").textContent = "快速新增紀錄";
    document.getElementById("saveBtnLabel").textContent = "儲存至 localStorage";
    document.getElementById("cancelEditBtn").hidden = true;
  }

  function deleteFile(fileId) {
    const room = state.rooms.find((r) => r.id === activeRoomId);
    if (!room) return;
    room.files = room.files.filter((f) => f.id !== fileId);
    saveState();
    renderVilla();
    renderDrawerContent();
    showToast("已移除該筆文件紀錄。");
  }

  function handleFileFormSubmit(e) {
    e.preventDefault();
    const room = state.rooms.find((r) => r.id === activeRoomId);
    if (!room) return;

    const editId = document.getElementById("editFileId").value.trim();
    const title = document.getElementById("fileTitleInput").value.trim();
    if (!title) return;

    const payload = {
      id: editId || `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title,
      type: document.getElementById("fileTypeInput").value,
      date: document.getElementById("fileDateInput").value || todayDateStr(),
      url: document.getElementById("fileUrlInput").value.trim(),
      summary: document.getElementById("fileSummaryInput").value.trim(),
      tags: document
        .getElementById("fileTagsInput")
        .value.split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    };

    if (editId) {
      const idx = room.files.findIndex((f) => f.id === editId);
      if (idx >= 0) room.files[idx] = payload;
      showToast("已更新文件紀錄。");
    } else {
      room.files.unshift(payload);
      showToast("已新增文件至本機 localStorage。");
    }

    saveState();
    resetFileForm();
    renderVilla();
    renderDrawerContent();
  }

  /* =========================================================
     JSON Export / Import, Seed Reset & Markdown Sync
     ========================================================= */
  function exportJson() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `virtual-villa-hq-backup-${todayDateStr()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("已匯出 JSON 備份檔。");
  }

  function importJsonFile(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || !Array.isArray(parsed.rooms)) {
          throw new Error("格式不正確");
        }
        saveState({
          rooms: parsed.rooms,
          lastSync: formatTimestamp(new Date())
        });
        renderVilla();
        if (activeRoomId) renderDrawerContent();
        showToast("已成功匯入 JSON 知識庫。");
      } catch (_) {
        showToast("匯入失敗：請確認檔案為有效的 JSON 備份。");
      }
    };
    reader.readAsText(file);
  }

  function resetToSeed() {
    saveState({
      rooms: deepClone(DEFAULT_ROOMS),
      lastSync: formatTimestamp(new Date())
    });
    renderVilla();
    if (activeRoomId) renderDrawerContent();
    showToast("已重新載入預設知識庫。");
  }

  function openSyncModal() {
    const select = document.getElementById("syncRoomSelect");
    select.innerHTML = state.rooms
      .map((r) => `<option value="${r.id}">${escapeHtml(r.floor)} · ${escapeHtml(r.name)}</option>`)
      .join("");
    if (activeRoomId) select.value = activeRoomId;
    document.getElementById("syncModalBackdrop").hidden = false;
    document.getElementById("syncModal").hidden = false;
  }

  function closeSyncModal() {
    document.getElementById("syncModalBackdrop").hidden = true;
    document.getElementById("syncModal").hidden = true;
  }

  function applyMarkdownSync() {
    const roomId = document.getElementById("syncRoomSelect").value;
    const raw = document.getElementById("markdownInput").value.trim();
    const room = state.rooms.find((r) => r.id === roomId);
    if (!room || !raw) {
      showToast("請貼上至少一行 Markdown 清單項目。");
      return;
    }

    const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    let added = 0;

    lines.forEach((line) => {
      const cleaned = line.replace(/^[-*]\s+/, "").trim();
      if (!cleaned) return;

      // Extract inline #tags
      const tags = [];
      const textWithoutTags = cleaned.replace(/#([^\s#]+)/g, (_, tag) => {
        tags.push(tag);
        return "";
      }).trim();

      // Match [Title](URL) - Summary
      const mdLink = textWithoutTags.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)(?:\s*[-–—:]\s*(.*))?$/);
      if (mdLink) {
        room.files.unshift({
          id: `md-${Date.now()}-${added}`,
          title: mdLink[1].trim(),
          type: "Bookmark",
          url: mdLink[2].trim(),
          date: todayDateStr(),
          summary: (mdLink[3] || "").trim(),
          tags
        });
      } else {
        const parts = textWithoutTags.split(/\s+[-–—]\s+/);
        room.files.unshift({
          id: `md-${Date.now()}-${added}`,
          title: parts[0].trim(),
          type: "Note",
          url: "",
          date: todayDateStr(),
          summary: parts.slice(1).join(" - ").trim(),
          tags
        });
      }
      added++;
    });

    if (added > 0) {
      saveState();
      renderVilla();
      if (activeRoomId === room.id) renderDrawerContent();
      document.getElementById("markdownInput").value = "";
      closeSyncModal();
      showToast(`已從 Markdown 同步匯入 ${added} 筆文件卡片。`);
    }
  }

  /* =========================================================
     Two Free-Roaming Dogs (Husky & Golden Retriever)
     ========================================================= */
  const DOG_MESSAGES = {
    husky: [
      "汪！記得飲水伸展一下。",
      "今天也在別墅裡隨處巡邏。",
      "偶爾抬頭看看窗外也很不錯。",
      "沒有任何待辦事項，心情很好。"
    ],
    golden: [
      "今天在花園曬太陽很舒服。",
      "搖尾巴休息中，隨時歡迎摸摸。",
      "散步一下，靈感會更清晰。",
      "草地很軟，適合發呆五分鐘。"
    ]
  };

  const WAYPOINTS = [
    // 1/F hallway & rooms
    { left: 10, bottom: 32 },
    { left: 29, bottom: 32 },
    { left: 48, bottom: 32 },
    { left: 66, bottom: 32 },
    // Garden
    { left: 82, bottom: 30 },
    { left: 90, bottom: 30 },
    // 2/F hallway & rooms
    { left: 14, bottom: 204 },
    { left: 38, bottom: 204 },
    { left: 60, bottom: 204 },
    // 3/F hallway & rooms
    { left: 18, bottom: 378 },
    { left: 42, bottom: 378 },
    { left: 63, bottom: 378 }
  ];

  function initDogs() {
    document.getElementById("spriteHusky").innerHTML = DOG_SVGS.husky;
    document.getElementById("spriteGolden").innerHTML = DOG_SVGS.golden;

    const huskyEl = document.getElementById("petHusky");
    const goldenEl = document.getElementById("petGolden");

    const stateHusky = { el: huskyEl, bubble: document.getElementById("bubbleHusky"), left: 29, bottom: 32 };
    const stateGolden = { el: goldenEl, bubble: document.getElementById("bubbleGolden"), left: 84, bottom: 30 };

    placeDog(stateHusky, stateHusky.left, stateHusky.bottom);
    placeDog(stateGolden, stateGolden.left, stateGolden.bottom);

    huskyEl.addEventListener("click", (e) => {
      e.stopPropagation();
      speakDog(stateHusky, "husky");
    });
    goldenEl.addEventListener("click", (e) => {
      e.stopPropagation();
      speakDog(stateGolden, "golden");
    });

    setInterval(() => wanderDog(stateHusky), 6200);
    setInterval(() => wanderDog(stateGolden), 7400);
  }

  function placeDog(dog, left, bottom) {
    dog.el.style.left = `${left}%`;
    dog.el.style.bottom = `${bottom}px`;
    dog.left = left;
    dog.bottom = bottom;
  }

  function wanderDog(dog) {
    const isNight = document.body.getAttribute("data-theme") === "night";
    if (isNight) {
      dog.el.classList.remove("walking");
      dog.el.classList.add("sleeping");
      return;
    }
    dog.el.classList.remove("sleeping");

    const target = WAYPOINTS[Math.floor(Math.random() * WAYPOINTS.length)];
    dog.el.classList.toggle("facing-left", target.left < dog.left);
    dog.el.classList.add("walking");
    placeDog(dog, target.left, target.bottom);

    setTimeout(() => {
      dog.el.classList.remove("walking");
    }, 2800);
  }

  function speakDog(dog, key) {
    const pool = DOG_MESSAGES[key];
    const msg = pool[Math.floor(Math.random() * pool.length)];
    dog.bubble.textContent = msg;
    dog.bubble.hidden = false;
    setTimeout(() => {
      dog.bubble.hidden = true;
    }, 3200);
  }

  /* =========================================================
     Helpers & Event Wiring
     ========================================================= */
  function showToast(message) {
    const container = document.getElementById("toastContainer");
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3000);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function escapeAttr(url) {
    try {
      const parsed = new URL(url);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return escapeHtml(parsed.href);
      }
    } catch (_) {
      return "#";
    }
    return "#";
  }

  function wireEvents() {
    // Room View / List View toggle
    document.querySelectorAll(".rv-btn").forEach((btn) => {
      btn.addEventListener("click", () => setRoomViewMode(btn.dataset.roomView));
    });
    const closeSelBtn = document.getElementById("closeSelPanelBtn");
    if (closeSelBtn) {
      closeSelBtn.addEventListener("click", () => {
        const panel = document.getElementById("roomSelectionPanel");
        if (panel) panel.hidden = true;
      });
    }
    const addSelBtn = document.getElementById("selPanelAddBtn");
    if (addSelBtn) {
      addSelBtn.addEventListener("click", () => {
        setRoomViewMode("list");
        document.getElementById("fileTitleInput").focus();
      });
    }

    // Segmented day/night switch
    document.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        themeMode = btn.dataset.mode;
        safeSetStorage(THEME_KEY, themeMode);
        applyTheme();
      });
    });

    // Global search
    const searchInput = document.getElementById("globalSearch");
    const clearBtn = document.getElementById("clearSearchBtn");
    searchInput.addEventListener("input", () => {
      clearBtn.hidden = !searchInput.value.trim();
      renderVilla();
      if (activeRoomId) renderDrawerContent();
    });
    clearBtn.addEventListener("click", () => {
      searchInput.value = "";
      clearBtn.hidden = true;
      renderVilla();
      if (activeRoomId) renderDrawerContent();
    });

    // Drawer controls
    document.getElementById("closeDrawerBtn").addEventListener("click", closeDrawer);
    document.getElementById("drawerBackdrop").addEventListener("click", closeDrawer);
    document.getElementById("fileForm").addEventListener("submit", handleFileFormSubmit);
    document.getElementById("cancelEditBtn").addEventListener("click", resetFileForm);

    // Export / Import / Seed
    document.getElementById("exportJsonBtn").addEventListener("click", exportJson);
    const importInput = document.getElementById("importFileInput");
    document.getElementById("importJsonBtn").addEventListener("click", () => importInput.click());
    importInput.addEventListener("change", (e) => {
      if (e.target.files && e.target.files[0]) {
        importJsonFile(e.target.files[0]);
        e.target.value = "";
      }
    });
    document.getElementById("resetSeedBtn").addEventListener("click", resetToSeed);

    // Markdown sync modal
    document.getElementById("openSyncModalBtn").addEventListener("click", openSyncModal);
    document.getElementById("closeSyncModalBtn").addEventListener("click", closeSyncModal);
    document.getElementById("cancelSyncBtn").addEventListener("click", closeSyncModal);
    document.getElementById("syncModalBackdrop").addEventListener("click", closeSyncModal);
    document.getElementById("applySyncBtn").addEventListener("click", applyMarkdownSync);

    // Book Edit / Bind Link Modal
    const closeBookBtn = document.getElementById("closeBookModalBtn");
    const cancelBookBtn = document.getElementById("cancelBookBtn");
    const bookBackdrop = document.getElementById("bookModalBackdrop");
    const bookForm = document.getElementById("bookForm");
    const bookOpenLinkBtn = document.getElementById("bookOpenLinkBtn");
    if (closeBookBtn) closeBookBtn.addEventListener("click", closeBookModal);
    if (cancelBookBtn) cancelBookBtn.addEventListener("click", closeBookModal);
    if (bookBackdrop) bookBackdrop.addEventListener("click", closeBookModal);
    if (bookOpenLinkBtn) {
      bookOpenLinkBtn.addEventListener("click", () => {
        const u = document.getElementById("bookUrlInput").value.trim();
        if (u) window.open(u, "_blank", "noopener,noreferrer");
      });
    }
    document.querySelectorAll(".book-color-swatch").forEach((sw) => {
      sw.addEventListener("click", () => syncBookColorSwatches(sw.dataset.color));
    });
    if (bookForm) {
      bookForm.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!editingBookCtx) return;
        const { room, book } = editingBookCtx;
        const title = document.getElementById("bookTitleInput").value.trim();
        const url = document.getElementById("bookUrlInput").value.trim();
        const description = document.getElementById("bookDescInput").value.trim();
        if (!title) return;
        if (book) {
          book.title = title;
          book.url = url;
          book.description = description;
          book.color = selectedBookColor;
        } else {
          if (!Array.isArray(room.books)) room.books = [];
          room.books.push({
            id: `bk-${Date.now()}`,
            title,
            url,
            description,
            color: selectedBookColor
          });
        }
        saveState();
        renderRoomInterior(room);
        closeBookModal();
        showToast(book ? "已更新書本設定（localStorage）" : "已新增書本至本機書櫃");
      });
    }

    // Memo Article Reader Modal
    const closeArtBtn = document.getElementById("closeArticleModalBtn");
    const artBackdrop = document.getElementById("articleModalBackdrop");
    const artEditBtn = document.getElementById("articleEditBtn");
    const artDeleteBtn = document.getElementById("articleDeleteBtn");
    if (closeArtBtn) closeArtBtn.addEventListener("click", closeArticleModal);
    if (artBackdrop) artBackdrop.addEventListener("click", closeArticleModal);
    if (artEditBtn) {
      artEditBtn.addEventListener("click", () => {
        if (!activeArticleCtx) return;
        const { file } = activeArticleCtx;
        closeArticleModal();
        setRoomViewMode("list");
        if (typeof startEditFile === "function") startEditFile(file);
      });
    }
    if (artDeleteBtn) {
      artDeleteBtn.addEventListener("click", () => {
        if (!activeArticleCtx) return;
        const { room, file } = activeArticleCtx;
        room.files = (room.files || []).filter((f) => f.id !== file.id);
        saveState();
        closeArticleModal();
        renderRoomInterior(room);
        renderVilla();
        showToast("已刪除筆記");
      });
    }

    // Wealth HQ Unread Envelope Modal
    const closeEnvBtn = document.getElementById("closeEnvelopeModalBtn");
    const envBackdrop = document.getElementById("envelopeModalBackdrop");
    const envAddForm = document.getElementById("envAddForm");
    if (closeEnvBtn) closeEnvBtn.addEventListener("click", closeEnvelopeModal);
    if (envBackdrop) envBackdrop.addEventListener("click", closeEnvelopeModal);
    if (envAddForm) {
      envAddForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const input = document.getElementById("envNewItemInput");
        const text = input.value.trim();
        if (!text) return;
        if (!Array.isArray(state.wealthInbox)) state.wealthInbox = [];
        state.wealthInbox.unshift({ id: `inb-${Date.now()}`, text, done: false });
        input.value = "";
        saveState();
        renderEnvelopeModal();
        const room = state.rooms.find((r) => r.id === activeRoomId);
        if (room) renderRoomInterior(room);
      });
    }

    // Calendar & Important Dates Modal (Local-First + Google Calendar Sync)
    const calBtn = document.getElementById("toggleCalendarBtn");
    const calModal = document.getElementById("calendarModal");
    const calBackdrop = document.getElementById("calendarModalBackdrop");
    const closeCalBtn = document.getElementById("closeCalendarModalBtn");
    const calPrevBtn = document.getElementById("calPrevBtn");
    const calNextBtn = document.getElementById("calNextBtn");
    const calTodayBtn = document.getElementById("calTodayBtn");
    const calAddForm = document.getElementById("calAddForm");
    const calExportIcsBtn = document.getElementById("calExportIcsBtn");
    const gcalClientInput = document.getElementById("gcalClientIdInput");

    const CAL_CAT_LABEL = {
      monthly: "每月交錢",
      yearly: "每年交錢",
      meet: "約會／聚餐",
      other: "其他"
    };

    function normalizeCalCat(cat) {
      if (cat === "bill") return "monthly";
      if (cat === "sub") return "yearly";
      return CAL_CAT_LABEL[cat] ? cat : "other";
    }

    let calYear = new Date().getFullYear();
    let calMonth = new Date().getMonth(); // 0-indexed
    let calSelectedDate = todayDateStr();
    let calActiveCat = "monthly";
    const calTooltip = document.getElementById("calHoverTooltip");

    document.querySelectorAll(".cal-cat-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        calActiveCat = pill.dataset.calCat || "monthly";
        document.querySelectorAll(".cal-cat-pill").forEach((p) => {
          p.classList.toggle("active", p === pill);
        });
      });
    });

    function pad2(n) { return String(n).padStart(2, "0"); }
    function makeDateKey(y, m, d) { return `${y}-${pad2(m + 1)}-${pad2(d)}`; }

    function showCalTooltip(cellEl, dayEvs) {
      if (!calTooltip || !dayEvs.length) return;
      calTooltip.innerHTML = dayEvs.map((ev) => {
        const c = normalizeCalCat(ev.cat);
        return `<div class="cht-item">
          <div class="cht-head"><i class="cal-ring-dot cat-${c}"></i><span>${escapeHtml(CAL_CAT_LABEL[c])}</span></div>
          <strong>${escapeHtml(ev.title)}</strong>
          ${ev.note ? `<small>${escapeHtml(ev.note)}</small>` : ""}
        </div>`;
      }).join("");
      calTooltip.hidden = false;
      const rect = cellEl.getBoundingClientRect();
      const tipW = Math.min(240, window.innerWidth - 24);
      let left = rect.left + rect.width / 2 - tipW / 2;
      left = Math.max(12, Math.min(left, window.innerWidth - tipW - 12));
      const top = rect.top > 120 ? rect.top - calTooltip.offsetHeight - 8 : rect.bottom + 8;
      calTooltip.style.width = `${tipW}px`;
      calTooltip.style.left = `${left}px`;
      calTooltip.style.top = `${Math.max(12, top)}px`;
    }

    function hideCalTooltip() {
      if (calTooltip) calTooltip.hidden = true;
    }

    function buildGoogleCalUrl(ev) {
      const compact = (ev.date || todayDateStr()).replace(/-/g, "");
      const dt = new Date((ev.date || todayDateStr()) + "T00:00:00");
      dt.setDate(dt.getDate() + 1);
      const nextCompact = `${dt.getFullYear()}${pad2(dt.getMonth() + 1)}${pad2(dt.getDate())}`;
      const c = normalizeCalCat(ev.cat);
      const params = new URLSearchParams({
        action: "TEMPLATE",
        text: `[${CAL_CAT_LABEL[c]}] ${ev.title}`,
        dates: `${compact}/${nextCompact}`,
        details: ev.note || "由 Second Brain · Glass Villa 建立"
      });
      return `https://calendar.google.com/calendar/render?${params.toString()}`;
    }

    function exportMonthIcs() {
      const prefix = `${calYear}-${pad2(calMonth + 1)}-`;
      const monthEvents = (state.calendarEvents || []).filter((e) => (e.date || "").startsWith(prefix));
      if (monthEvents.length === 0) {
        showToast("本月未有可匯出的日程");
        return;
      }
      const lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Second Brain Glass Villa//Local-First Calendar//ZH"
      ];
      monthEvents.forEach((ev) => {
        const c = normalizeCalCat(ev.cat);
        const dStart = ev.date.replace(/-/g, "");
        const dt = new Date(ev.date + "T00:00:00");
        dt.setDate(dt.getDate() + 1);
        const dEnd = `${dt.getFullYear()}${pad2(dt.getMonth() + 1)}${pad2(dt.getDate())}`;
        lines.push(
          "BEGIN:VEVENT",
          `UID:${ev.id}@virtual-villa-local`,
          `DTSTART;VALUE=DATE:${dStart}`,
          `DTEND;VALUE=DATE:${dEnd}`,
          `SUMMARY:[${CAL_CAT_LABEL[c]}] ${ev.title}`,
          `DESCRIPTION:${(ev.note || "").replace(/\n/g, "\\n")}`,
          "END:VEVENT"
        );
      });
      lines.push("END:VCALENDAR");
      const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `villa-calendar-${calYear}-${pad2(calMonth + 1)}.ics`;
      a.click();
      URL.revokeObjectURL(url);
      showToast(`已匯出 ${monthEvents.length} 筆本月日程 (.ics)`);
    }

    function renderCalendar() {
      const label = document.getElementById("calMonthLabel");
      const grid = document.getElementById("calGrid");
      const dayLabel = document.getElementById("calSelectedDateLabel");
      const listEl = document.getElementById("calDayEvents");
      if (!label || !grid || !listEl) return;

      hideCalTooltip();
      label.textContent = `${calYear} 年 ${calMonth + 1} 月`;
      const firstDay = new Date(calYear, calMonth, 1).getDay();
      const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
      const todayKey = todayDateStr();
      const events = state.calendarEvents || [];

      grid.innerHTML = "";
      for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement("span");
        empty.className = "cal-cell is-empty";
        grid.appendChild(empty);
      }
      for (let d = 1; d <= daysInMonth; d++) {
        const key = makeDateKey(calYear, calMonth, d);
        const dayEvs = events.filter((e) => e.date === key);
        const uniqueCats = [...new Set(dayEvs.map((e) => normalizeCalCat(e.cat)))];
        const primaryCat = uniqueCats[0] || "";
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className =
          "cal-cell" +
          (key === todayKey ? " is-today" : "") +
          (key === calSelectedDate ? " is-selected" : "") +
          (primaryCat ? ` has-ring ring-${primaryCat}` : "");

        const extraDots = uniqueCats.length > 1
          ? `<span class="cal-dots">${uniqueCats.slice(0, 4).map((c) => `<i class="cal-ring-dot cat-${c}"></i>`).join("")}</span>`
          : `<span class="cal-dots"></span>`;
        btn.innerHTML = `<span class="cal-num">${d}</span>${extraDots}`;

        btn.addEventListener("click", () => {
          calSelectedDate = key;
          renderCalendar();
        });
        if (dayEvs.length > 0) {
          btn.addEventListener("mouseenter", () => showCalTooltip(btn, dayEvs));
          btn.addEventListener("mouseleave", hideCalTooltip);
        }
        grid.appendChild(btn);
      }

      if (dayLabel) dayLabel.textContent = calSelectedDate;
      const selEvs = events.filter((e) => e.date === calSelectedDate);
      if (selEvs.length === 0) {
        listEl.innerHTML = `<div class="empty-files">當日暫無日程紀錄</div>`;
      } else {
        listEl.innerHTML = selEvs.map((ev) => {
          const c = normalizeCalCat(ev.cat);
          return `
          <div class="cal-ev-row">
            <div class="cal-ev-main">
              <span class="cal-ev-tag cat-${c}">${escapeHtml(CAL_CAT_LABEL[c])}${ev.time ? ` · ${escapeHtml(ev.time)}` : ""}</span>
              <strong>${escapeHtml(ev.title)}</strong>
              ${ev.note ? `<small>${escapeHtml(ev.note)}</small>` : ""}
            </div>
            <div class="cal-ev-actions">
              <a class="cal-gcal-link" href="${escapeHtml(buildGoogleCalUrl(ev))}" target="_blank" rel="noopener noreferrer">加入 Google</a>
              <button type="button" class="icon-btn cal-edit-btn" data-cal-edit="${escapeHtml(ev.id)}" aria-label="編輯">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
              </button>
              <button type="button" class="icon-btn cal-del-btn" data-cal-del="${escapeHtml(ev.id)}" aria-label="刪除">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
              </button>
            </div>
          </div>`;
        }).join("");
        listEl.querySelectorAll(".cal-edit-btn").forEach((eb) => {
          eb.addEventListener("click", () => {
            const ev = (state.calendarEvents || []).find((e) => e.id === eb.dataset.calEdit);
            if (!ev || !calAddForm) return;
            editingCalEventId = ev.id;
            document.getElementById("calEventTitle").value = ev.title || "";
            const timeEl = document.getElementById("calEventTime");
            if (timeEl) timeEl.value = ev.time || "";
            document.getElementById("calEventNote").value = ev.note || "";
            calActiveCat = normalizeCalCat(ev.cat);
            document.querySelectorAll(".cal-cat-pill").forEach((p) => {
              p.classList.toggle("active", p.dataset.calCat === calActiveCat);
            });
            calAddForm.hidden = false;
            document.getElementById("calEventTitle").focus();
          });
        });
        listEl.querySelectorAll(".cal-del-btn").forEach((del) => {
          del.addEventListener("click", () => {
            const id = del.dataset.calDel;
            state.calendarEvents = (state.calendarEvents || []).filter((e) => e.id !== id);
            saveState();
            renderCalendar();
          });
        });
      }
    }

    let editingCalEventId = null;
    const calOpenAddBtn = document.getElementById("calOpenAddFormBtn");
    if (calOpenAddBtn && calAddForm) {
      calOpenAddBtn.addEventListener("click", () => {
        editingCalEventId = null;
        calAddForm.hidden = !calAddForm.hidden;
        if (!calAddForm.hidden) {
          document.getElementById("calEventTitle").value = "";
          const timeEl = document.getElementById("calEventTime");
          if (timeEl) timeEl.value = "";
          document.getElementById("calEventNote").value = "";
          document.getElementById("calEventTitle").focus();
        }
      });
    }

    function openCalendarModal() {
      if (!calModal || !calBackdrop) return;
      renderCalendar();
      calBackdrop.hidden = false;
      calModal.hidden = false;
    }

    function closeCalendarModal() {
      hideCalTooltip();
      if (calModal) calModal.hidden = true;
      if (calBackdrop) calBackdrop.hidden = true;
    }

    if (calBtn) calBtn.addEventListener("click", (e) => { e.stopPropagation(); openCalendarModal(); });
    if (closeCalBtn) closeCalBtn.addEventListener("click", closeCalendarModal);
    if (calBackdrop) calBackdrop.addEventListener("click", closeCalendarModal);
    if (calPrevBtn) calPrevBtn.addEventListener("click", () => {
      calMonth--; if (calMonth < 0) { calMonth = 11; calYear--; }
      renderCalendar();
    });
    if (calNextBtn) calNextBtn.addEventListener("click", () => {
      calMonth++; if (calMonth > 11) { calMonth = 0; calYear++; }
      renderCalendar();
    });
    if (calTodayBtn) calTodayBtn.addEventListener("click", () => {
      const now = new Date();
      calYear = now.getFullYear();
      calMonth = now.getMonth();
      calSelectedDate = todayDateStr();
      renderCalendar();
    });
    if (calExportIcsBtn) calExportIcsBtn.addEventListener("click", exportMonthIcs);
    if (calAddForm) calAddForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = document.getElementById("calEventTitle").value.trim();
      const timeEl = document.getElementById("calEventTime");
      const time = timeEl ? timeEl.value : "";
      const cat = calActiveCat || "monthly";
      const note = document.getElementById("calEventNote").value.trim();
      if (!title) return;
      if (!Array.isArray(state.calendarEvents)) state.calendarEvents = [];
      if (editingCalEventId) {
        const target = state.calendarEvents.find((ev) => ev.id === editingCalEventId);
        if (target) {
          target.title = title;
          target.time = time;
          target.cat = cat;
          target.note = note;
        }
        editingCalEventId = null;
      } else {
        state.calendarEvents.push({ id: `cal-${Date.now()}`, date: calSelectedDate, title, time, cat, note });
      }
      saveState();
      document.getElementById("calEventTitle").value = "";
      if (timeEl) timeEl.value = "";
      document.getElementById("calEventNote").value = "";
      calAddForm.hidden = true;
      renderCalendar();
      showToast("已儲存日程至本機 localStorage");
    });

    if (gcalClientInput) {
      gcalClientInput.value = state.gcalClientId || "";
      gcalClientInput.addEventListener("change", () => {
        state.gcalClientId = gcalClientInput.value.trim();
        saveState();
        showToast("已更新本機 OAuth Client ID（不會上傳 GitHub）");
      });
    }

    // Escape key closes drawer / modal
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (calModal && !calModal.hidden) {
          closeCalendarModal();
        } else if (document.getElementById("bookModal") && !document.getElementById("bookModal").hidden) {
          closeBookModal();
        } else if (document.getElementById("envelopeModal") && !document.getElementById("envelopeModal").hidden) {
          closeEnvelopeModal();
        } else if (!document.getElementById("syncModal").hidden) {
          closeSyncModal();
        } else if (activeRoomId) {
          closeDrawer();
        }
      }
    });
  }

  /* Boot */
  initStars();
  applyTheme();
  updateClock();
  setInterval(updateClock, 30000);
  renderVilla();
  if (document.getElementById("spriteHusky") && document.getElementById("spriteGolden")) {
    initDogs();
  }
  /* =========================================================
     Daily Unread Modal (Gmail Unread Topics + 9 Rooms Latest Reports)
     STRICT LOCAL-FIRST: zero hardcoded real emails or keys.
     ========================================================= */
  function initDailyUnread() {
    const openBtn = document.getElementById("toggleUnreadBtn");
    const modal = document.getElementById("dailyUnreadModal");
    const backdrop = document.getElementById("dailyUnreadBackdrop");
    const closeBtn = document.getElementById("closeDailyUnreadBtn");
    const badgeEl = document.getElementById("unreadTotalBadge");
    const gmailListEl = document.getElementById("duGmailList");
    const roomsListEl = document.getElementById("duRoomsList");
    const configBtn = document.getElementById("duToggleConfigBtn");
    const configBox = document.getElementById("duConfigBox");
    const gasInput = document.getElementById("duGasUrlInput");
    const saveGasBtn = document.getElementById("duSaveGasBtn");
    const statusPill = document.getElementById("duStatusPill");
    if (!openBtn || !modal) return;

    const DEMO_GMAIL = [
      {
        threadId: "demo-1",
        from: "示範寄件者 · Weekly Briefing",
        subject: "【示範】本週 AI 工具與開源架構重點摘要",
        snippet: "連結你的私人 Google Apps Script 端點後，這裡將即時顯示你的真實未讀郵件主題與前 100 字摘要。",
        time: "09:15"
      },
      {
        threadId: "demo-2",
        from: "示範寄件者 · Research Desk",
        subject: "【示範】市場週報與下週重要財經日程提醒",
        snippet: "純示範資料：所有憑證與端點均只儲存在你的瀏覽器 localStorage，絕不會上傳至 GitHub。",
        time: "08:40"
      }
    ];

    let liveThreads = null;

    function renderGmail(items, isDemo) {
      if (!gmailListEl) return;
      if (statusPill) statusPill.textContent = isDemo ? "示範模式" : "已連線";
      if (badgeEl) {
        badgeEl.textContent = String(items.length);
        badgeEl.hidden = items.length === 0;
      }
      gmailListEl.innerHTML = items.map((m) => {
        const href = m.threadId && !String(m.threadId).startsWith("demo-")
          ? `https://mail.google.com/mail/u/0/#inbox/${encodeURIComponent(m.threadId)}`
          : "https://mail.google.com/mail/u/0/#inbox";
        return `
          <div class="du-card">
            <div class="du-card-head">
              <span class="du-sender">${escapeHtml(m.from || "Gmail")}</span>
              <span class="du-time">${escapeHtml(m.time || "")}</span>
            </div>
            <strong class="du-subject">${escapeHtml(m.subject || "(無主旨)")}</strong>
            <p class="du-snippet">${escapeHtml((m.snippet || "").slice(0, 120))}</p>
            <a class="du-gmail-link" href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">在 Gmail 打開 ↗</a>
          </div>`;
      }).join("");
    }

    function renderRoomsSummary() {
      if (!roomsListEl) return;
      roomsListEl.innerHTML = state.rooms.map((r) => {
        const sorted = [...(r.files || [])].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
        const latest = sorted[0];
        const isUnread = latest && latest.isRead !== true;
        return `
          <div class="du-room-row" data-du-room="${escapeHtml(r.id)}">
            <div class="du-room-main" style="flex:1;cursor:pointer;">
              <span class="du-room-meta">${escapeHtml(r.floor)} · ${escapeHtml(r.expertName)}</span>
              <strong>${escapeHtml(latest ? latest.title : "尚無最新報告")}</strong>
              <small>${escapeHtml(latest ? latest.date : "點擊進入房間新增")}</small>
            </div>
            ${latest ? `<button type="button" class="du-mark-btn" data-toggle-room-read="${escapeHtml(r.id)}">${isUnread ? "標記已讀" : "標記未讀"}</button>` : ""}
            ${isUnread ? `<span class="du-unread-dot" aria-hidden="true"></span>` : ""}
          </div>`;
      }).join("");
      roomsListEl.querySelectorAll(".du-room-main").forEach((el) => {
        el.addEventListener("click", () => {
          const roomId = el.parentElement.dataset.duRoom;
          const room = state.rooms.find((x) => x.id === roomId);
          if (room && room.files && room.files.length > 0) {
            const sorted = [...room.files].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
            sorted[0].isRead = true;
            saveState();
            if (typeof window.refreshVillaUnreadBadge === "function") window.refreshVillaUnreadBadge();
          }
          closeModal();
          openDrawer(roomId);
        });
      });
      roomsListEl.querySelectorAll(".du-mark-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const room = state.rooms.find((x) => x.id === btn.dataset.toggleRoomRead);
          if (!room || !room.files || room.files.length === 0) return;
          const sorted = [...room.files].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
          sorted[0].isRead = sorted[0].isRead !== true;
          saveState();
          if (typeof window.refreshVillaUnreadBadge === "function") window.refreshVillaUnreadBadge();
          renderRoomsSummary();
        });
      });
    }

    async function fetchLiveGmail(url) {
      if (!url) {
        liveThreads = null;
        renderGmail(DEMO_GMAIL, true);
        return;
      }
      try {
        const res = await fetch(url);
        const data = await res.json();
        const list = Array.isArray(data) ? data : (data.items || data.threads || []);
        liveThreads = list;
        renderGmail(list, false);
      } catch (_) {
        showToast("無法讀取端點，已切回示範模式");
        renderGmail(DEMO_GMAIL, true);
      }
    }

    function openModal() {
      renderRoomsSummary();
      if (gasInput) gasInput.value = state.gmailGasUrl || "";
      if (state.gmailGasUrl) {
        fetchLiveGmail(state.gmailGasUrl);
      } else {
        renderGmail(DEMO_GMAIL, true);
      }
      if (backdrop) backdrop.hidden = false;
      modal.hidden = false;
    }

    function closeModal() {
      if (backdrop) backdrop.hidden = true;
      modal.hidden = true;
    }

    openBtn.addEventListener("click", (e) => { e.stopPropagation(); openModal(); });
    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    if (backdrop) backdrop.addEventListener("click", closeModal);
    if (configBtn && configBox) {
      configBtn.addEventListener("click", () => { configBox.hidden = !configBox.hidden; });
    }
    if (saveGasBtn && gasInput) {
      saveGasBtn.addEventListener("click", () => {
        state.gmailGasUrl = gasInput.value.trim();
        saveState();
        fetchLiveGmail(state.gmailGasUrl);
        showToast(state.gmailGasUrl ? "已儲存私人端點並讀取未讀郵件" : "已清除端點，切回示範模式");
      });
    }

    document.querySelectorAll(".du-tab-btn").forEach((tabBtn) => {
      tabBtn.addEventListener("click", () => {
        const tab = tabBtn.dataset.duTab;
        document.querySelectorAll(".du-tab-btn").forEach((b) => b.classList.toggle("active", b === tabBtn));
        const gPanel = document.getElementById("duGmailPanel");
        const rPanel = document.getElementById("duRoomsPanel");
        if (gPanel) gPanel.hidden = tab !== "gmail";
        if (rPanel) rPanel.hidden = tab !== "rooms";
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) closeModal();
    });
  }

  /* =========================================================
     Calendar v3 Day Sheet & Weekly Top 5 Goals (Local-First)
     ========================================================= */
  function initCalendarV3AndGoals() {
    const daySheet = document.getElementById("calDaySheet");
    const closeDaySheetBtn = document.getElementById("closeCalDaySheetBtn");
    const calGrid = document.getElementById("calGrid");
    const connectBtn = document.getElementById("calConnectGoogleBtn");
    const configBox = document.getElementById("calGoogleConfigBox");
    const gcalInput = document.getElementById("calGcalClientInput");
    const saveGcalBtn = document.getElementById("calSaveGcalBtn");

    if (calGrid && daySheet) {
      calGrid.addEventListener("click", (e) => {
        if (e.target.closest(".cal-cell:not(.is-empty)")) {
          daySheet.hidden = false;
        }
      });
    }
    if (closeDaySheetBtn && daySheet) {
      closeDaySheetBtn.addEventListener("click", () => { daySheet.hidden = true; });
    }
    if (connectBtn && configBox) {
      connectBtn.addEventListener("click", () => { configBox.hidden = !configBox.hidden; });
    }
    if (gcalInput) gcalInput.value = state.gcalClientId || "";
    if (saveGcalBtn && gcalInput) {
      saveGcalBtn.addEventListener("click", () => {
        state.gcalClientId = gcalInput.value.trim();
        saveState();
        showToast("已儲存 Google Calendar OAuth 設定（僅存本機）");
      });
    }

    // Tab switch: 月曆行程 | 每週目標
    const tabCal = document.getElementById("calTabCalendar");
    const tabGoals = document.getElementById("calTabGoals");
    document.querySelectorAll(".cal-main-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        const t = btn.dataset.calMainTab;
        document.querySelectorAll(".cal-main-tab").forEach((b) => {
          const active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", String(active));
        });
        if (tabCal) tabCal.hidden = t !== "calendar";
        if (tabGoals) tabGoals.hidden = t !== "goals";
        if (t === "goals") renderWeeklyGoals();
      });
    });

    // Weekly Top 5 Goals
    const DOMAINS = ["AI Lab", "投資", "職涯", "財富", "生活"];
    if (!state.weeklyGoals || typeof state.weeklyGoals !== "object") {
      state.weeklyGoals = {};
    }

    function getMonday(d) {
      const copy = new Date(d.getFullYear(), d.getMonth(), d.getDate());
      const day = copy.getDay() || 7;
      copy.setDate(copy.getDate() - (day - 1));
      return copy;
    }

    let currentMonday = getMonday(new Date());

    function weekKeyOf(mon) {
      const p = (n) => String(n).padStart(2, "0");
      return `${mon.getFullYear()}-${p(mon.getMonth() + 1)}-${p(mon.getDate())}`;
    }

    function ensureWeekGoals(key) {
      if (!Array.isArray(state.weeklyGoals[key]) || state.weeklyGoals[key].length !== 5) {
        state.weeklyGoals[key] = Array.from({ length: 5 }, () => ({ text: "", done: false, tag: "" }));
      }
      return state.weeklyGoals[key];
    }

    function updateGoalsProgress(list) {
      const done = list.filter((g) => g.done).length;
      const pct = Math.round((done / 5) * 100);
      const txt = document.getElementById("wgProgressText");
      const fill = document.getElementById("wgProgressFill");
      if (txt) txt.textContent = `已完成 ${done} / 5 · ${pct}%`;
      if (fill) fill.style.width = `${pct}%`;
    }

    function renderWeeklyGoals() {
      const labelEl = document.getElementById("wgWeekLabel");
      const listEl = document.getElementById("wgGoalsList");
      if (!listEl) return;
      const sun = new Date(currentMonday);
      sun.setDate(currentMonday.getDate() + 6);
      const wkOfMonth = Math.ceil(currentMonday.getDate() / 7);
      if (labelEl) {
        labelEl.textContent = `${currentMonday.getFullYear()} 年 ${currentMonday.getMonth() + 1} 月第 ${wkOfMonth} 週：${currentMonday.getMonth() + 1}/${currentMonday.getDate()} – ${sun.getMonth() + 1}/${sun.getDate()}`;
      }
      const key = weekKeyOf(currentMonday);
      const list = ensureWeekGoals(key);
      updateGoalsProgress(list);

      listEl.innerHTML = "";
      list.forEach((g, idx) => {
        const row = document.createElement("div");
        row.className = "wg-goal-row" + (g.done ? " is-done" : "");
        const top = document.createElement("div");
        top.className = "wg-goal-top";
        const num = document.createElement("span");
        num.className = "wg-goal-num";
        num.textContent = `${idx + 1}.`;
        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.checked = !!g.done;
        cb.addEventListener("change", () => {
          g.done = cb.checked;
          row.classList.toggle("is-done", g.done);
          updateGoalsProgress(list);
          saveState();
        });
        const input = document.createElement("input");
        input.type = "text";
        input.className = "wg-goal-input";
        input.value = g.text || "";
        input.placeholder = `輸入第 ${idx + 1} 個本週重要目標`;
        input.addEventListener("input", () => {
          g.text = input.value;
          saveState();
        });
        top.append(num, cb, input);

        const tagRow = document.createElement("div");
        tagRow.className = "wg-tag-row";
        DOMAINS.forEach((dom) => {
          const pill = document.createElement("button");
          pill.type = "button";
          pill.className = "wg-tag-pill" + (g.tag === dom ? " active" : "");
          pill.textContent = dom;
          pill.addEventListener("click", () => {
            g.tag = g.tag === dom ? "" : dom;
            tagRow.querySelectorAll(".wg-tag-pill").forEach((p) => p.classList.toggle("active", p.textContent === g.tag));
            saveState();
          });
          tagRow.appendChild(pill);
        });
        row.append(top, tagRow);
        listEl.appendChild(row);
      });
    }

    const prevW = document.getElementById("wgPrevWeekBtn");
    const nextW = document.getElementById("wgNextWeekBtn");
    const thisW = document.getElementById("wgThisWeekBtn");
    const saveW = document.getElementById("wgSaveBtn");
    if (prevW) prevW.addEventListener("click", () => { currentMonday.setDate(currentMonday.getDate() - 7); renderWeeklyGoals(); });
    if (nextW) nextW.addEventListener("click", () => { currentMonday.setDate(currentMonday.getDate() + 7); renderWeeklyGoals(); });
    if (thisW) thisW.addEventListener("click", () => { currentMonday = getMonday(new Date()); renderWeeklyGoals(); });
    if (saveW) saveW.addEventListener("click", () => { saveState(); showToast("已存檔本週目標"); });

    // Expose live unread badge refresher synced with room files + Gmail read state
    if (!state.readGmailIds || typeof state.readGmailIds !== "object") state.readGmailIds = {};
    window.refreshVillaUnreadBadge = function () {
      const badgeEl = document.getElementById("unreadTotalBadge");
      if (!badgeEl) return;
      const unreadRooms = state.rooms.reduce((sum, r) => {
        const sorted = [...(r.files || [])].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
        const latest = sorted[0];
        return sum + (latest && latest.isRead !== true ? 1 : 0);
      }, 0);
      const total = unreadRooms;
      badgeEl.textContent = String(total);
      badgeEl.hidden = total <= 0;
    };
    window.refreshVillaUnreadBadge();
  }

  /* =========================================================
     3.5F Penthouse Modals: Focus/Motto, Calendar, 5-Year Goals
     ========================================================= */
  function initPenthouseModals() {
    if (!state.focusMotto || typeof state.focusMotto !== "object") {
      state.focusMotto = { keyword: "", motto: "" };
    }
    if (!Array.isArray(state.fiveYearGoals)) {
      state.fiveYearGoals = [];
    }

    const fmModal = document.getElementById("focusMottoModal");
    const fmBackdrop = document.getElementById("focusMottoBackdrop");
    const fmClose = document.getElementById("closeFocusMottoBtn");
    const fmForm = document.getElementById("focusMottoForm");
    const fmKey = document.getElementById("fmKeywordInput");
    const fmText = document.getElementById("fmMottoInput");

    const openFocusMotto = () => {
      if (!fmModal) return;
      if (fmKey) fmKey.value = state.focusMotto.keyword || "";
      if (fmText) fmText.value = state.focusMotto.motto || "";
      if (fmBackdrop) fmBackdrop.hidden = false;
      fmModal.hidden = false;
    };
    const closeFocusMotto = () => {
      if (fmBackdrop) fmBackdrop.hidden = true;
      if (fmModal) fmModal.hidden = true;
    };
    if (fmClose) fmClose.addEventListener("click", closeFocusMotto);
    if (fmBackdrop) fmBackdrop.addEventListener("click", closeFocusMotto);
    if (fmForm) fmForm.addEventListener("submit", (e) => {
      e.preventDefault();
      state.focusMotto = {
        keyword: fmKey ? fmKey.value.trim() : "",
        motto: fmText ? fmText.value.trim() : ""
      };
      saveState();
      closeFocusMotto();
      showToast("已儲存今日 Focus & Motto");
    });

    const fyModal = document.getElementById("fiveYearModal");
    const fyBackdrop = document.getElementById("fiveYearBackdrop");
    const fyClose = document.getElementById("closeFiveYearBtn");
    const fyList = document.getElementById("fyGoalsList");
    const fyForm = document.getElementById("fyAddForm");
    const fyOpenBoard = document.getElementById("fyOpenCorkboardBtn");

    // 5×5 Bingo Grid (25 editable cells persisted in localStorage)
    if (!Array.isArray(state.bingoGrid) || state.bingoGrid.length !== 25) {
      state.bingoGrid = Array.from({ length: 25 }, () => ({ text: "", done: false }));
    }
    let bingoMode = "check"; // 'check' | 'edit'
    const bingoGridEl = document.getElementById("bingoGrid");
    const bingoStatsEl = document.getElementById("bingoStatsText");

    const countBingoLines = (cells) => {
      let lines = 0;
      for (let r = 0; r < 5; r++) {
        if ([0, 1, 2, 3, 4].every((c) => cells[r * 5 + c].done)) lines++;
      }
      for (let c = 0; c < 5; c++) {
        if ([0, 1, 2, 3, 4].every((r) => cells[r * 5 + c].done)) lines++;
      }
      if ([0, 6, 12, 18, 24].every((i) => cells[i].done)) lines++;
      if ([4, 8, 12, 16, 20].every((i) => cells[i].done)) lines++;
      return lines;
    };

    const renderFiveYear = () => {
      if (!bingoGridEl) return;
      const doneCount = state.bingoGrid.filter((g) => g.done).length;
      const lineCount = countBingoLines(state.bingoGrid);
      if (bingoStatsEl) {
        bingoStatsEl.textContent = `已完成 ${doneCount} / 25 格 · Bingo ${lineCount} 條`;
      }
      bingoGridEl.innerHTML = "";
      state.bingoGrid.forEach((cell, i) => {
        const el = document.createElement("div");
        el.className = "bingo-cell" + (cell.done ? " is-done" : "");
        const label = document.createElement("span");
        label.className = "bingo-cell-text";
        label.textContent = cell.text || `${i + 1}`;
        if (!cell.text) label.classList.add("is-empty");
        el.appendChild(label);

        if (cell.done) {
          const ring = document.createElement("span");
          ring.className = "bingo-circle-mark";
          ring.setAttribute("aria-hidden", "true");
          el.appendChild(ring);
        }

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "bingo-edit-btn";
        editBtn.title = "編輯文字";
        editBtn.setAttribute("aria-label", `編輯第 ${i + 1} 格`);
        editBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`;
        editBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          const next = window.prompt(`編輯第 ${i + 1} 格目標（留空代表清除）：`, cell.text || "");
          if (next !== null) {
            cell.text = next.trim();
            saveState();
            renderFiveYear();
          }
        });
        el.appendChild(editBtn);

        el.addEventListener("click", () => {
          cell.done = !cell.done;
          saveState();
          renderFiveYear();
        });
        bingoGridEl.appendChild(el);
      });
    };

    const openFiveYear = () => {
      if (!fyModal) return;
      renderFiveYear();
      if (fyBackdrop) fyBackdrop.hidden = false;
      fyModal.hidden = false;
    };
    const closeFiveYear = () => {
      if (fyBackdrop) fyBackdrop.hidden = true;
      if (fyModal) fyModal.hidden = true;
    };
    if (fyClose) fyClose.addEventListener("click", closeFiveYear);
    if (fyBackdrop) fyBackdrop.addEventListener("click", closeFiveYear);
    if (fyOpenBoard) fyOpenBoard.addEventListener("click", () => {
      closeFiveYear();
      const vbBtn = document.getElementById("toggleVisionBtn");
      if (vbBtn) vbBtn.click();
    });

    document.querySelectorAll(".fy-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const t = btn.dataset.fyTab;
        if (t === "board") {
          closeFiveYear();
          const vbBtn = document.getElementById("toggleVisionBtn");
          if (vbBtn) vbBtn.click();
          return;
        }
        document.querySelectorAll(".fy-tab-btn").forEach((b) => b.classList.toggle("active", b === btn));
        const gP = document.getElementById("fyGoalsPanel");
        const bP = document.getElementById("fyBoardPanel");
        if (gP) gP.hidden = t !== "goals";
        if (bP) bP.hidden = t !== "board";
      });
    });

    window.openPenthouseTarget = (target) => {
      if (target === "avatar") {
        openFocusMotto();
      } else if (target === "calendar") {
        const calBtn = document.getElementById("toggleCalendarBtn");
        if (calBtn) calBtn.click();
      } else if (target === "vision") {
        openFiveYear();
      }
    };
  }

  /* =========================================================
     Standalone Editable English Quote List: Rose of the Day
     ========================================================= */
  const ROSE_QUOTES = [
    "It is only with the heart that one can see rightly.",
    "What is essential is invisible to the eye.",
    "It is the time you have wasted for your rose that makes your rose so important.",
    "You become responsible, forever, for what you have tamed.",
    "All grown-ups were once children, but only few of them remember it.",
    "Look at the stars and remember how quiet beauty endures.",
    "A gentle heart makes even the smallest planet feel like home.",
    "Tend to the quiet things that bring your spirit warmth.",
    "Curiosity is the lantern that keeps the night sky bright.",
    "Love does not look at each other, but outward together in the same direction.",
    "One runs the risk of weeping a little, if one lets oneself be tamed.",
    "Make your life a dream, and a dream a reality.",
    "The most beautiful things in the world are felt softly in silence.",
    "Keep a little corner of your sky just for wonder.",
    "Every sunset is a quiet promise that tomorrow will glow again.",
    "Guard the kindness in your heart like a rose under glass.",
    "In the midst of winter, remember the warmth you carry within.",
    "Sometimes the smallest step opens an entire universe."
  ];

  function initRoseQuoteModal() {
    const modal = document.getElementById("roseQuoteModal");
    const backdrop = document.getElementById("roseModalBackdrop");
    const closeX = document.getElementById("closeRoseModalBtn");
    const closeBtn = document.getElementById("roseCloseBtn");
    const nextBtn = document.getElementById("roseNextQuoteBtn");
    const quoteEl = document.getElementById("roseQuoteText");
    const reminderEl = document.getElementById("roseReminderInput");
    if (!modal || !quoteEl) return;

    const getDailyIndex = () => {
      const d = new Date();
      return (d.getFullYear() * 372 + (d.getMonth() + 1) * 31 + d.getDate()) % ROSE_QUOTES.length;
    };
    let currentIdx = getDailyIndex();

    const showQuote = (idx) => {
      quoteEl.textContent = `"${ROSE_QUOTES[idx % ROSE_QUOTES.length]}"`;
    };

    const openRose = () => {
      const todayKey = todayDateStr();
      if (!state.roseReminders || typeof state.roseReminders !== "object") state.roseReminders = {};
      showQuote(currentIdx);
      if (reminderEl) reminderEl.value = state.roseReminders[todayKey] || "";
      if (backdrop) backdrop.hidden = false;
      modal.hidden = false;
    };
    const closeRose = () => {
      if (backdrop) backdrop.hidden = true;
      modal.hidden = true;
    };

    if (closeX) closeX.addEventListener("click", closeRose);
    if (closeBtn) closeBtn.addEventListener("click", closeRose);
    if (backdrop) backdrop.addEventListener("click", closeRose);
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        let next = currentIdx;
        if (ROSE_QUOTES.length > 1) {
          while (next === currentIdx) {
            next = Math.floor(Math.random() * ROSE_QUOTES.length);
          }
        }
        currentIdx = next;
        showQuote(currentIdx);
      });
    }
    if (reminderEl) {
      reminderEl.addEventListener("input", () => {
        if (!state.roseReminders || typeof state.roseReminders !== "object") state.roseReminders = {};
        state.roseReminders[todayDateStr()] = reminderEl.value;
        saveState();
      });
    }

    window.openRoseModal = openRose;
  }

  // Apply Little Prince 01-09 default theme labels if user hasn't customized yet
  const LITTLE_PRINCE_DEFAULTS = {
    articulation: { code: "01", name: "自我進修學院", expertName: "地理學家" },
    "ai-lab": { code: "02", name: "AI 工具實驗室", expertName: "飛行員" },
    philosophy: { code: "03", name: "靈感與思維", expertName: "小狐狸" },
    "career-brand": { code: "04", name: "個人職涯 Studio", expertName: "點燈人" },
    trading: { code: "05", name: "投資教練・市場訓練場", expertName: "國王" },
    wealth: { code: "06", name: "財富總部・資產配置", expertName: "商人" },
    tax: { code: "07", name: "預留空間", expertName: "沉睡小貓" },
    australia: { code: "08", name: "旅遊與世界探索", expertName: "旅行者小王子" },
    "travel-life": { code: "09", name: "資訊雷達站", expertName: "天文學家" }
  };
  if (!state.littlePrinceApplied) {
    state.rooms.forEach((r) => {
      const lp = LITTLE_PRINCE_DEFAULTS[r.id];
      if (lp) {
        r.code = lp.code;
        r.name = lp.name;
        r.expertName = lp.expertName;
      }
    });
    state.littlePrinceApplied = true;
    saveState();
  }

  wireEvents();
  initVisionBoard();
  initDailyUnread();
  initCalendarV3AndGoals();
  initPenthouseModals();
  initRoseQuoteModal();

  window.openVillaRoom = openDrawer;
  window.showVillaToast = showToast;
  window.getVillaRoomCounts = getRoomCountsMap;
})();
