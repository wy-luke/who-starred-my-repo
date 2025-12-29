# Who Starred My Repo

English | [简体中文](./README_zh.md)

## Overview

This project helps you discover the standout developers who starred your repository.

> It fetches all stargazers for your repository, calculates an "Influence Score" for each user, and lets you sort by it or other single metrics like starred date, followers count, total stars he got or public repos count.

## Tech Stack

- React 19 + TypeScript
- Vite 7 + TanStack React Start + TanStack Router
- TanStack Query
- GitHub GraphQL API
- Tailwind CSS 4
- Biome
- Vitest

## Development

### Prerequisites

- Node.js 22
- pnpm 10.24.0
- Apply for a GitHub Personal Access Token, required to call the GitHub GraphQL API.

### Install Dependencies

```bash
pnpm install
```

### Start the App (Requires VITE_GITHUB_TOKEN Environment Variable)

```bash
pnpm dev
```

### Use Mock Data (No Need for VITE_GITHUB_TOKEN)

```bash
pnpm dev:mock
```
