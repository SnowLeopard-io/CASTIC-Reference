# CASTIC Reference

## 第40届全国青少年科技创新大赛 · 参赛经验总结与训练平台

**CASTIC Reference** 是一个基于第40届（2025年）全国青少年科技创新大赛参赛选手真实反馈与经验沉淀的系统化训练平台。旨在帮助第41届及未来的参赛选手快速了解比赛流程、掌握核心技能、提升实战能力。

---

## 项目简介 | Overview

**中文**

CASTIC Reference 是一个纯静态网页平台，基于往届参赛选手的实战经验总结，提供知识库、赛题训练题库、模板下载、AI 助手四大模块。所有内容均以 Markdown 文档形式组织，通过零构建的 HTML/CSS/JS 架构呈现，可直接部署至 GitHub Pages 使用。

**English**

CASTIC Reference is a purely static web platform built on real-world experience from previous CASTIC (China Adolescents Science & Technology Innovation Contest) participants. It offers four main modules: Knowledge Base, Question Bank, Template Downloads, and AI Assistant. All content is organized as Markdown documents, rendered through a build-free HTML/CSS/JS architecture, and can be deployed directly to GitHub Pages.

---

## 功能模块 | Modules

### 知识库 | Knowledge Base

**中文**

11 个知识板块、27 篇实战文档，覆盖赛前准备、赛制解析、任务方法、技术专项、团队协作、答辩展示、赛后复盘等参赛全流程。每篇文档均由往届选手基于真实经验撰写，配有目录导航、全文搜索和暗色主题。

**English**

11 knowledge sections with 27 practical documents covering the entire competition journey: pre-competition preparation, competition format analysis, task methodology, technical skills, teamwork, presentation, and post-competition review. Each document is written by previous participants based on real experience, featuring table of contents navigation, full-text search, and dark mode.

### 赛题训练题库 | Question Bank

**中文**

40 道模拟命题，分为团队赛（20 题）和个人赛（20 题）两大板块。团队赛覆盖环境科学、物联网、数据分析等跨学科方向；个人赛涵盖编程算法、物理实验、化学分析、生物实验四大模块。题目基于 AI 技术参考生成，模拟真实比赛风格与难度，帮助选手锻炼动手能力。

**English**

40 practice questions divided into two categories: Team Competition (20 questions) and Individual Competition (20 questions). The team section covers interdisciplinary topics such as environmental science, IoT, and data analysis. The individual section spans programming algorithms, physics experiments, chemical analysis, and biology experiments. Questions are AI-generated references simulating real competition style and difficulty.

### 模板下载 | Templates

**中文**

免费提供 8 个 PPT 汇报模板（物理、生化、科技三种风格）和 4 个 Word 简历模板，帮助选手在展示环节脱颖而出。

**English**

8 free PPT presentation templates (Physics, Biology/Chemistry, and Technology styles) and 4 Word resume templates to help participants stand out during the presentation phase.

### AI 助手 | AI Assistant

**中文**

集成在知识库和题库页面右侧的 AI 对话面板，自动注入当前文档内容作为上下文，支持流式对话、思考过程展示、快捷提问建议。支持自定义 API Key、Base URL 和模型选择。

**English**

An AI chat panel integrated into the right side of the Knowledge Base and Question Bank pages. It automatically injects the current document content as context, supporting streaming conversations, reasoning process display, and quick question suggestions. Custom API Key, Base URL, and model selection are supported.

---

## 技术架构 | Tech Stack

**中文**

- **前端**：纯 HTML5 + CSS3 + JavaScript（ES6+）
- **Markdown 渲染**：marked.js + highlight.js + KaTeX
- **AI 接口**：兼容 OpenAI API 格式（默认 Moark API）
- **部署**：GitHub Pages（零构建，直接推送）
- **字体**：Inter + Space Grotesk + Noto Sans SC + JetBrains Mono

**English**

- **Frontend**: Pure HTML5 + CSS3 + JavaScript (ES6+)
- **Markdown Rendering**: marked.js + highlight.js + KaTeX
- **AI API**: OpenAI-compatible API (Moark API by default)
- **Deployment**: GitHub Pages (zero build, direct push)
- **Fonts**: Inter + Space Grotesk + Noto Sans SC + JetBrains Mono

---

## 快速开始 | Quick Start

### 本地预览 | Local Preview

```bash
# 使用 VS Code Live Server 或任何静态文件服务器
# 在 docs 目录下启动
cd docs
npx serve .
```

### 部署到 GitHub Pages | Deploy to GitHub Pages

**中文**

1. 将 `docs/` 目录推送到你的 GitHub 仓库
2. 在仓库 Settings → Pages 中，将 Source 设为 "Deploy from a branch"
3. 选择分支和 `/docs` 文件夹
4. 访问 `https://<你的用户名>.github.io/<仓库名>/`

**English**

1. Push the `docs/` directory to your GitHub repository
2. In repository Settings → Pages, set Source to "Deploy from a branch"
3. Select the branch and `/docs` folder
4. Visit `https://<your-username>.github.io/<repo-name>/`

---

## 项目结构 | Project Structure

```
docs/
├── index.html              # 首页
├── knowledge-base.html     # 知识库
├── question-bank.html      # 题库
├── templates.html          # 模板下载
├── css/
│   ├── base.css            # 设计 Token、重置、字体
│   ├── components.css      # 导航栏、搜索弹窗、按钮
│   ├── homepage.css        # 首页样式
│   └── knowledge-base.css  # 知识库/题库样式
├── js/
│   ├── shared.js           # 导航栏、主题切换、搜索入口
│   ├── config.js           # 知识库数据配置
│   ├── question-bank-config.js  # 题库数据配置
│   ├── navigation.js       # 侧边栏导航
│   ├── markdown.js         # Markdown 渲染
│   ├── search.js           # 全文搜索
│   ├── ai-assistant.js     # AI 助手
│   ├── knowledge-base.js   # 知识库主控
│   └── question-bank.js    # 题库主控
├── SourceDocument/         # 知识库 Markdown 文档
├── QuestionBank/           # 题库 Markdown 文档
│   ├── TeamQuestions/      # 团队赛命题
│   └── PersonalQuestions/  # 个人赛命题
└── TemplateResources/      # 模板文件
    ├── PPT/                # PPT 模板
    └── WORD/               # Word 模板
```

---

## 许可 | License

**中文**

本项目仅供学习与交流使用。所有参赛经验总结内容版权归原作者所有。题库题目基于 AI 生成，并非官方真题。

**English**

This project is for learning and reference purposes only. All competition experience content is copyrighted by the original authors. Question bank items are AI-generated references, not official exam questions.

---

**CASTIC Reference** · 祝同学们在第 41 届及未来的比赛中取得优异成绩！

**CASTIC Reference** · Wishing all participants great success in the 41st CASTIC and beyond!