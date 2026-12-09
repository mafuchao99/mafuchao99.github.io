---
title: "把日常工具收拢到本地：一些轻量工程实践笔记"
date: 2026-12-05T14:30:00+08:00
categories: ["技术"]
tags: ["Node.js", "工程实践", "工具"]
summary: "在本地搭建顺手的小工具时，少引入重型依赖、保持清晰的数据流，往往比一开始追求大而全更耐用。"
---

做个人工具最容易掉进的一个坑，是把业余项目当成百万级并发系统来设计。等到真正要用的时候，光启动环境就要跑三四个容器。

最近重新整理本地开发习惯，给自己定了几条尽量克制的原则。

## 一、把文件当作最简单的数据库

对于配置、草稿、个人知识库这类低频写入的数据，文件系统本身就已经足够强大了：

1. 读写链路极短，不需要额外的连接池和迁移脚本；
2. 用任何文本编辑器都能直接查看和修复；
3. 配合 `git diff`，每次变更都一目了然。

比如在 Node.js 里扫描一个 Markdown 目录，几十行原生代码就能搞定：

```ts
import { readdir } from "node:fs/promises";
import { join } from "node:path";

export async function listMarkdownFiles(dir: string) {
  const entries = await readdir(dir, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .map((entry) => join(dir, entry.name))
    .sort()
    .reverse();
}
```

## 二、样式和内容分离

当页面足够纯粹时，甚至不需要复杂的 CSS 框架。一份语义清晰的模板，加上围绕阅读体验打磨好的 CSS 变量，就能在浅色「素笺」和深色「夜读」之间自然切换。

```css
:root {
  --paper: #faf8f4;
  --ink: #1e1c19;
  --accent: #b84a39;
}
```

> 复杂度一旦被引入，就会持续收取维护税。先让东西跑起来、看起来舒服，再按真实痛点一点点加功能。

## 三、把发布动作交给流水线

用 Hugo 这类静态站点生成器最大的好处是：本地专注写作，把构建和上线交给 GitHub Actions。只要一次 `git push`，几十秒后全站就会自动刷新。
