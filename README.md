# Who Starred My Repo

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7.0-646CFF?logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-4.0-38B2AC?logo=tailwind-css&logoColor=white)
![Biome](https://img.shields.io/badge/Biome-2.0-60A5FA?logo=biome&logoColor=white)

English | [中文](./README_zh.md)

## Overview

Have you ever wondered whether there are hidden open-source influencers among the users who starred your repository? This project helps you discover them!

- **Influence Ranking**: Computes an "Open Source Influence" score for each stargazer based on multiple metrics.
- **Detailed Metrics**: Sort users by:
  - 🌟 Total Stars
  - 📅 Starred Date
  - 👥 Followers Count
  - 📦 Public Repositories

Check out the live demo: [Who Starred My Repo](https://who-starred-my-repo.vercel.app/)

> You may encounter rate limits from GitHub API causing request failures. You could clone the project and run it locally with your own GitHub token.

## 📸 Screenshots

![screenshot](./public/screenshot.png)

## 🛠️ Tech Stack

- React 19 + TypeScript
- Vite 7 + TanStack React Start
- TanStack Query
- GitHub GraphQL API
- Tailwind CSS 4
- Biome
- Vitest

## 🚀 Development

### Prerequisites

- **Node.js**: v22
- **pnpm**: v10.24.0

### Start Project

1. **Install dependencies**

   ```bash
   pnpm install
   ```

2. **Configure Environment Variables**

   You need a [GitHub Personal Access Token](https://github.com/settings/personal-access-tokens) to fetch data from GitHub.

   Copy `.env` to `.env.local` and add your token:

   ```env
   GITHUB_TOKEN=your_personal_access_token
   ```

   > **Note**: Never commit `.env.local` to Github.

3. **Start**

   ```bash
   # Start (GITHUB_TOKEN required)
   pnpm dev

   # Or start with mock data (GITHUB_TOKEN not required)
   pnpm dev:mock
   ```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
