# 未完成日志 · Hugo 个人博客

一个基于 **Hugo** 的纯 Markdown 静态个人博客，内置极简纸墨书卷风自定义主题 `themes/mojian/`，零后端依赖，开箱支持 GitHub Pages 自动部署。

## 目录结构

```text
.
├── hugo.toml                  # 站点配置（名称、简介、域名、主题等）
├── archetypes/posts.md        # 新建文章时的 Frontmatter 模板
├── content/
│   ├── about.md               # 关于页
│   ├── archive.md             # 归档页入口
│   └── posts/                 # 所有博客 Markdown 文章
├── themes/mojian/             # 自定义纸墨风主题（以后换主题改 hugo.toml 即可）
└── .github/workflows/hugo.yml # GitHub Pages 自动编译发布流水线
```

## 常用命令

```bash
# 本地启动开发预览（自动热更新，-D 包含草稿）
hugo server -D

# 新建一篇文章
hugo new posts/2026-12-10-first-post.md

# 本地编译静态产物到 public/
hugo --minify
```

## 发布到 GitHub Pages（推荐自动化方式）

1. 修改 `hugo.toml` 里的 `baseURL`（例如 `https://<你的用户名>.github.io/` 或你的仓库子路径）。
2. 在 GitHub 新建仓库并推送代码：
   ```bash
   git add .
   git commit -m "init hugo blog"
   git branch -M main
   git remote add origin <你的仓库地址>
   git push -u origin main
   ```
3. 打开 GitHub 仓库的 **Settings → Pages**，将 **Source** 改为 **GitHub Actions**。
4. 之后每次写完文章 `git push`，GitHub 会自动运行 `.github/workflows/hugo.yml` 编译并更新线上博客。
