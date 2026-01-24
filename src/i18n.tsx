import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from "react";

export type Language = "en" | "zh";

const STORAGE_KEY = "app-language";

const translations = {
  en: {
    // Main page
    title: "Who Starred My Repo?",
    subtitle: "Reveal the hidden influencers among your stargazers",
    starOnGithub: "Star on GitHub",

    // Search form
    analyze: "Analyze",
    deepAnalysis: "Deep Analysis",
    on: "ON",
    deepModeTooltipTitle: "Deep Analysis Mode",
    deepModeTooltipDesc:
      "Fetches star counts for each user's repositories. More accurate data, but slower due to higher query volume.",
    normalModeTooltipTitle: "Normal Mode",
    normalModeTooltipDesc: "Fetches follower and repository counts only (no star counts). Fast and lightweight.",
    validationError: "Please enter a valid repo format (owner/name)",

    // API key input
    useOwnToken: "Use your own GitHub token",
    hide: "Hide",
    rateLimitTitle: "⚠️ API rate limit reached",
    rateLimitDesc: "Please use your own GitHub token to continue.",
    tokenSecurityNote:
      "🔒 Your token is stored locally and only used for API requests. It is never uploaded to our servers.",
    createToken: "Create a GitHub token",
    tokenSaved: "Token saved",

    // Sort controls
    stargazers: "Stargazers",
    showingTop: "Showing top",
    loadingMore: "Loading more...",
    fetchingAll: "Fetching all stargazers...",
    allLoaded: "✓ All loaded",
    hitCache: "Hit Cache",
    quota: "Quota",
    sortBy: "Sort by",
    ascending: "Ascending",
    descending: "Descending",
    forceRefresh: "Force refresh data",

    // Sort labels
    sortInfluence: "Influence Score",
    sortStarredAt: "Starred Date",
    sortFollowers: "Followers Count",
    sortStars: "Stars Count",
    sortRepos: "Repos Count",

    // Influence tooltip
    influenceScoreWeights: "Influence Score Weights",
    followers: "Followers",
    ownerStars: "Owner Stars",
    collabStars: "Collab Stars",
    publicRepos: "Public Repos",

    // Rate limit tooltip
    rateLimitTooltipTitle: "GitHub API Rate Limit",
    remaining: "Remaining",
    cost: "Cost",
    points: "points",
    resetsAt: "Resets at",

    // Stargazer card
    repos: "Repos",
    stars: "Stars",
    starredOn: "Starred on",
    influenceScore: "Influence Score",

    // Stargazers grid
    loadMoreStargazers: "Load more stargazers",

    // Loading & Error states
    fetchingStargazers: "Fetching stargazers...",
    analysisFailed: "Analysis Failed",
    defaultError: "Something went wrong. Please check the repo name.",
    noStargazersFound: "No stargazers found",
    noStargazersDesc: "The repository might be empty, private, or hidden.",

    // 404 page
    pageNotFound: "Page Not Found",
    pageNotFoundDesc: "The page you're looking for doesn't exist or has been moved.",
    backToHome: "Back to Home",

    // Error fallback
    somethingWentWrong: "Something Went Wrong",
    errorDefault: "An unexpected error occurred. Please try again.",
    tryAgain: "Try Again",
    refreshPage: "Refresh Page",
  },
  zh: {
    // Main page
    title: "谁给我点了 Star？",
    subtitle: "仓库 Star 用户分析，发现隐藏的大佬",
    starOnGithub: "Star on GitHub",

    // Search form
    analyze: "分析",
    deepAnalysis: "深度分析",
    on: "开启",
    deepModeTooltipTitle: "深度分析模式",
    deepModeTooltipDesc: "获取每个用户仓库的 Star 数量。数据更准确，但由于查询量较大，速度较慢。",
    normalModeTooltipTitle: "普通模式",
    normalModeTooltipDesc: "仅获取粉丝和仓库数量（不查询 Star 数量）。快速且轻量。",
    validationError: "请输入正确的仓库格式 (owner/name)",

    // API key input
    useOwnToken: "使用自己的 GitHub Token",
    hide: "收起",
    rateLimitTitle: "⚠️ API 请求次数已达上限",
    rateLimitDesc: "请使用自己的 GitHub Token 继续。",
    tokenSecurityNote: "🔒 你的 Token 仅保存在本地，仅用于 API 请求，不会上传到服务器。",
    createToken: "创建 GitHub Token",
    tokenSaved: "Token 已保存",

    // Sort controls
    stargazers: "Star 用户",
    showingTop: "显示前",
    loadingMore: "加载中...",
    fetchingAll: "正在获取所有用户...",
    allLoaded: "✓ 全部加载完成",
    hitCache: "缓存命中",
    quota: "配额",
    sortBy: "排序",
    ascending: "升序",
    descending: "降序",
    forceRefresh: "强制刷新数据",

    // Sort labels
    sortInfluence: "影响力得分",
    sortStarredAt: "Star 时间",
    sortFollowers: "粉丝数",
    sortStars: "Star 数",
    sortRepos: "仓库数",

    // Influence tooltip
    influenceScoreWeights: "影响力得分权重",
    followers: "粉丝",
    ownerStars: "个人项目 Star",
    collabStars: "协作项目 Star",
    publicRepos: "公开仓库",

    // Rate limit tooltip
    rateLimitTooltipTitle: "GitHub API 速率限制",
    remaining: "剩余",
    cost: "消耗",
    points: "点数",
    resetsAt: "重置时间",

    // Stargazer card
    repos: "仓库",
    stars: "Star",
    starredOn: "Star 于",
    influenceScore: "影响力得分",

    // Stargazers grid
    loadMoreStargazers: "加载更多用户",

    // Loading & Error states
    fetchingStargazers: "正在获取用户...",
    analysisFailed: "分析失败",
    defaultError: "出错了，请检查仓库名称。",
    noStargazersFound: "未找到 Star 用户",
    noStargazersDesc: "该仓库可能为空、私有或已隐藏。",

    // 404 page
    pageNotFound: "页面未找到",
    pageNotFoundDesc: "你访问的页面不存在或已被移动。",
    backToHome: "返回首页",

    // Error fallback
    somethingWentWrong: "出错了",
    errorDefault: "发生意外错误，请重试。",
    tryAgain: "重试",
    refreshPage: "刷新页面",
  },
} as const;

export type TranslationKey = keyof (typeof translations)["en"];

type LanguageContextType = {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey) => string;
};

const LanguageContext = createContext<LanguageContextType | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "en" || stored === "zh") {
      setLanguageState(stored);
    }
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem(STORAGE_KEY, lang);
  }, []);

  const t = useCallback((key: TranslationKey) => translations[language][key], [language]);

  return <LanguageContext value={{ language, setLanguage, t }}>{children}</LanguageContext>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}

export function useTranslation() {
  const { t } = useLanguage();
  return t;
}
