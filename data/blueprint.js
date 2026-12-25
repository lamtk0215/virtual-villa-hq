/* =========================================================
   Second Brain · Glass Villa — Empty-Shell Blueprint
   PRIVACY GUARANTEE: Zero personal data, zero real Drive IDs,
   zero emails/amounts/private files. All URLs default to "".
   ========================================================= */

export const BLUEPRINT_VERSION = "2.0.0-local-first";

export const DEFAULT_BLUEPRINT_BOOKS = {
  "ai-lab": [
    {
      id: "ai-my-apps",
      title: "我的 AI",
      description: "存放自己創立的 AI App Portfolio；點入後可切換成 App 卡片牆。",
      url: "",
      isAppPortfolio: true,
      apps: []
    },
    {
      id: "ai-github",
      title: "GitHub 大全",
      description: "集中存放好用的 GitHub Repo 與代理技能庫筆記連結。",
      url: ""
    },
    {
      id: "ai-others",
      title: "Others Link",
      description: "存放其他實用工具、PDF 或外部資源連結。",
      url: ""
    },
    {
      id: "ai-reference",
      title: "Reference",
      description: "收藏優秀設計作品與視覺風格參考連結。",
      url: ""
    }
  ],
  trading: [
    {
      id: "tr-playbook",
      title: "Playbook",
      description: "存放交易手冊、規則規格書與策略筆記。",
      url: ""
    },
    {
      id: "tr-books",
      title: "書本參考庫",
      description: "存放書本重點、章節目錄與試閱連結。",
      url: ""
    },
    {
      id: "tr-charts",
      title: "圖表參考庫",
      description: "存放形態圖解、Playbook 圖示與圖表資料庫。",
      url: ""
    },
    {
      id: "tr-excel",
      title: "Excel 庫存表",
      description: "存放量化回測、壓力測試清單與風控試算表。",
      url: ""
    },
    {
      id: "tr-youtube",
      title: "YouTube 追蹤報告",
      description: "存放分析師預測追蹤記錄與逐字稿深度分析。",
      url: ""
    }
  ],
  "career-brand": [
    {
      id: "cb-cv",
      title: "CV",
      description: "存放履歷版本與個人作品集／成就紀錄。",
      url: ""
    },
    {
      id: "cb-goal",
      title: "Career Goal",
      description: "收集目標方向的 Job Description (JD)。",
      url: ""
    },
    {
      id: "cb-app",
      title: "Application",
      description: "記錄已申請職位與進度。",
      url: ""
    },
    {
      id: "cb-interview",
      title: "Interview Prep",
      description: "記錄面試貼士、Q&A 準備與話術。",
      url: ""
    },
    {
      id: "cb-journal",
      title: "日誌",
      description: "記錄日常工作心路歷程。",
      url: ""
    }
  ],
  wealth: [
    {
      id: "w-report",
      title: "Report",
      description: "存放每日／定期財富管理委員會報告資料夾。",
      url: ""
    },
    {
      id: "w-data",
      title: "Data",
      description: "存放原始財務數據、對帳單與待處理截圖／檔案資料夾。",
      url: ""
    },
    {
      id: "w-dashboard",
      title: "Dashboard",
      description: "核心資產負債表、現金流試算表或視覺化 Dashboard 連結。",
      url: ""
    }
  ]
};

export const DEFAULT_WEALTH_INBOX = [];

export function getDefaultBooksForRoom(roomId) {
  const list = DEFAULT_BLUEPRINT_BOOKS[roomId];
  return list ? JSON.parse(JSON.stringify(list)) : [];
}
