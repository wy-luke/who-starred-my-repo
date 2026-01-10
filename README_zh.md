# Who Starred My Repo

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7.0-646CFF?logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-4.0-38B2AC?logo=tailwind-css&logoColor=white)
![Biome](https://img.shields.io/badge/Biome-2.0-60A5FA?logo=biome&logoColor=white)

[English](./README.md) | 中文

## 简介

是否曾经好奇，在那些给你仓库点过 Star 的用户中，是否有隐藏的开源大佬？本项目来帮助你找到答案！

- **影响力排行**: 基于多维度指标综合计算用户的「开源影响力」并进行排序
- **单维度排序**: 同时也支持按单一指标排序：
  - 🌟 Star 总数
  - 📅 Star 日期
  - 👥 粉丝 (Follower) 数量
  - 📦 公开仓库数量

在线预览: [Who Starred My Repo](https://who-starred-my-repo.vercel.app/)

> 你可能会遇到 GitHub API 的速率限制导致请求失败，此时你可以 Clone 本项目并在本地使用自己的 GitHub Token 来运行

## 📸 截图展示

![screenshot](./public/screenshot.png)

## 🛠️ 技术栈

- React 19 + TypeScript
- Vite 7 + TanStack React Start
- TanStack Query
- GitHub GraphQL API
- Tailwind CSS 4
- Biome
- Vitest

## 🚀 本地开发

### 环境要求

- **Node.js**: v22
- **pnpm**: v10.24.0

### 启动项目

1. **安装依赖**

   ```bash
   pnpm install
   ```

2. **配置环境变量**

   申请 [GitHub Personal Access Token](https://github.com/settings/personal-access-tokens) 用于调用 GitHub API

   复制 `.env` 文件为 `.env.local` 然后填入 Token：

   ```env
   GITHUB_TOKEN=your_personal_access_token
   ```

   > **注意**: 请勿将 `.env.local` 提交到 Github。

3. **启动项目**

   ```bash
   # 启动项目 (需要配置 GITHUB_TOKEN)
   pnpm dev

   # 或使用 Mock 数据启动 (无需配置 GITHUB_TOKEN)
   pnpm dev:mock
   ```

## 🤝 参与贡献

欢迎提交 Issue 或 Pull Request！
