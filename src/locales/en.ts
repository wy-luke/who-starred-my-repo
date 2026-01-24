export default {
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
} as const;
