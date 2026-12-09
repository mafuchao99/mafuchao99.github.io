# 博客 SEO 与扩展备忘录

> 备忘文档，仅存放在仓库 `docs/` 目录下，不会被 Hugo 编译发布到线上博客。
> 当前阶段以**专注写作、积累原创内容**为主，后续按需勾选启用即可。

---

## 一、SEO 现状与后续优化清单

### 1. 当前已具备的基础 SEO
- **可正常抓取**：HTTPS + 纯静态 HTML（`https://mafuchao99.github.io/`），无反爬或后端渲染障碍。
- **`robots.txt`**：已通过 `hugo.toml` 的 `enableRobotsTXT = true` 开启，允许抓取。
- **`sitemap.xml`**：Hugo 自动生成，包含首页、文章、分类、标签、关于、归档页及 `lastmod`。
- **基础 Meta**：已包含 `<html lang="zh-CN">`、语义化标签、每页独立的 `<title>` 和 `<meta name="description">`，以及基础 Open Graph（`og:title` / `og:description` / `og:type` / `og:url`）和 RSS（`/index.xml`）。

### 2. 后续可补强的站内 SEO（代码层）
- [ ] **`robots.txt` 声明 Sitemap**：自定义 `layouts/robots.txt`，追加 `Sitemap: https://mafuchao99.github.io/sitemap.xml`。
- [ ] **规范链接（Canonical）**：在 `themes/mojian/layouts/_partials/head.html` 中加入 `<link rel="canonical" href="{{ .Permalink }}">`，避免带参数 URL 造成重复收录。
- [ ] **JSON-LD 结构化数据**：为首页补充 `WebSite`，为文章页补充 `BlogPosting`（标题、作者、发布/修改时间等）。
- [ ] **社交分享卡片完善**：补充 `og:site_name`、`article:published_time`、`twitter:card` 及可选默认封面图 `og:image`。
- [ ] **摘要字段优先级**：`<meta name="description">` 优先读取文章 Frontmatter 的 `description` / `summary`，再回退自动摘要。

### 3. 搜索引擎收录实操（站外提交）
- [ ] **Google Search Console**（[search.google.com/search-console](https://search.google.com/search-console)）
  1. 添加网址前缀 `https://mafuchao99.github.io/`。
  2. 选择「HTML 标记（meta 标签）」或「HTML 文件（放 `static/` 目录）」完成所有权验证。
  3. 在「站点地图」中提交 `sitemap.xml`。
- [ ] **Bing Webmaster Tools**（[www.bing.com/webmasters](https://www.bing.com/webmasters)）
  - 可直接一键从 Google Search Console 导入站点和 Sitemap。
- [ ] **初始外链**：在 GitHub 主页 README 或常用社区资料页挂上博客地址，加速爬虫发现。
- **关于百度收录**：GitHub Pages（`*.github.io`）长期对百度爬虫不友好，百度极少收录免费二级域名。若日后重视百度流量，需绑定独立域名并配合国内可访问的静态托管（如 Cloudflare Pages / EdgeOne / 国内静态托管）再提交百度搜索资源平台。

---

## 二、常用扩展 / 插件候选清单

> Hugo 没有传统插件商店，扩展主要通过「第三方轻量服务」「Hugo 原生 Shortcodes / Render Hooks」「按需加载的小型前端库」实现。

### 0. 当前主题 `mojian` 已内置的功能（无需再装）
- 浅色「素笺」/ 深色「夜读」切换
- 首页分类筛选与 `/` 快捷键搜索（匹配标题、标签、摘要）
- 文章阅读进度条 + 右侧目录（TOC）滚动高亮
- 代码块语言标识 + 一键复制按钮
- 中文字数统计与预计阅读时间

### 1. 评论系统
- [ ] **Giscus（首选推荐）**：基于 GitHub Discussions，免费无广告、零后端、可同步明暗主题；适合 GitHub Pages，评论需 GitHub 账号。
- [ ] **Waline / Twikoo**：中文博客常用开源方案，支持匿名/邮箱免登录评论与邮件通知，需将轻量后端部署到 Vercel / Cloudflare。

### 2. 全文搜索（文章变多后考虑）
- [ ] **Pagefind（推荐）**：Rust 静态全文索引工具，在 GitHub Actions 构建完 Hugo 后生成分片索引，支持中文分词、可搜正文、零后端。
- [ ] **Fuse.js**：配合 Hugo 输出 `index.json` 做纯前端模糊搜索，实现最简单，适合几百篇以内的博客。
- [ ] **Algolia DocSearch**：云端专业搜索，体验好但配置偏重。

### 3. 访问统计与阅读量
- [ ] **Umami**：隐私友好、界面简洁、无 Cookie 弹窗（官方 Cloud 有免费额度，也支持自建）。
- [ ] **Cloudflare Web Analytics**：免费、极轻、无隐私追踪。
- [ ] **Vercount / 不蒜子（Busuanzi）**：在文章顶部显示阅读次数（Vercount 为不蒜子的现代替代方案，更稳定）。
- [ ] **Google Analytics (GA4)**：统计维度最全，但脚本偏重且可能被广告拦截器屏蔽。

### 4. 写作与排版增强
- [ ] **Callouts / Alerts 提示框**：支持 GitHub / Obsidian 风格的 `> [!NOTE]`、`> [!TIP]`、`> [!WARNING]`，用 Hugo 原生 Blockquote Render Hook 即可零 JS 实现。
- [ ] **图片灯箱（Medium Zoom / GLightbox）**：点击文章图片可放大预览。
- [ ] **Mermaid 图表**：Markdown 内画流程图、时序图，通过 Code Block Render Hook 按需加载。
- [ ] **KaTeX 数学公式**：按需加载，渲染 LaTeX 公式。
- [ ] **相关文章推荐**：使用 Hugo 原生 `Related` 能力，无需外部插件，在文末推荐相关文章。

### 5. 订阅与读者生态
- [ ] **RSS 样式美化（XSLT）**：点击 `/index.xml` 时显示排版友好的订阅指引页而非原始 XML。
- [ ] **Folo（原 Follow）RSS 认证**：在 RSS 输出中添加认领标签，绑定 Folo 账号。

---

## 三、建议节奏（防止过度折腾）

1. **现在（0–10 篇）**：专心写原创内容，把示例文章逐步替换成自己的真实文章。
2. **初具规模（10 篇左右）**：补齐站内 SEO 细节 + 提交 Google / Bing 收录；按需加「提示框 + 图片灯箱」。
3. **稳定更新（20 篇以上）**：根据互动和查阅需求，再考虑接入 **Giscus 评论**、**Umami / Vercount 统计** 和 **Pagefind 全文搜索**。
