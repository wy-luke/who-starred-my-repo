# Who Starred My Repo

[English](./README.md) | 简体中文

## 概览

茫茫人海中，找到那些给你点过 Star 的大佬。

> 展示所有 Star 了你的仓库的用户，基于多项指标综合计算每位用户的「影响力评分」并排序；同时也支持按 Star 日期、Follower 数量、 Star 数量、公开仓库数量等单项维度排序。

## 技术栈

- React 19 + TypeScript
- Vite 7 + TanStack React Start + TanStack Router
- TanStack Query
- GitHub GraphQL API
- Tailwind CSS 4
- Biome
- Vitest

## 开发

### 前置要求

- Node.js 22
- pnpm 10.24.0
- 申请 GitHub Personal Access Token，用于调用 Github GraphQL API。

### 安装依赖

```bash
pnpm install
```

### 启动 (需要配置 VITE_GITHUB_TOKEN 环境变量)

```bash
pnpm dev
```

### 使用 Mock 数据 (无需配置 VITE_GITHUB_TOKEN)

```bash
pnpm dev:mock
```
