export default {
  // Main page
  title: "Who Starred My Repo?",
  subtitle: "仓库 Star 用户分析，发现隐藏的大佬",
  starOnGithub: "Star on GitHub",

  // Search form
  analyze: "分析",
  deepAnalysis: "深度分析",
  on: "开启",
  deepModeTooltipTitle: "当前：深度分析模式",
  deepModeTooltipDesc: "查询每个用户的 Star 数，评估更准确，但速度较慢。",
  normalModeTooltipTitle: "当前：普通模式",
  normalModeTooltipDesc: "仅查询粉丝和仓库数量（不查询 Star 数），速度快",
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
  sortFollowers: "Followers",
  sortStars: "Stars",
  sortRepos: "Repos",

  // Influence tooltip
  influenceScoreWeights: "影响力得分权重",
  followers: "Followers",
  ownerStars: "个人项目 Star",
  collabStars: "协作项目 Star",
  publicRepos: "仓库数量",

  // Rate limit tooltip
  rateLimitTooltipTitle: "GitHub API 速率限制",
  remaining: "剩余",
  cost: "消耗",
  points: "点数",
  resetsAt: "重置时间",

  // Stargazer card
  repos: "Repos",
  stars: "Stars",
  starredOn: "Starred on",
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
} as const;
