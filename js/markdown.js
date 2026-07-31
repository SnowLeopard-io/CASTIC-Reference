/**
 * ============================================================
 *  markdown.js — Markdown 加载与渲染模块
 *  负责：fetch MD 文件、渲染为 HTML、生成目录
 * ============================================================
 */
const MarkdownRenderer = (() => {
  let currentAbortController = null;
  let mathInitialized = false;

  /**
   * 初始化 marked 数学扩展
   */
  function ensureMathExtension() {
    if (mathInitialized || typeof marked === 'undefined') return;
    mathInitialized = true;

    try {
      marked.use({
        extensions: [
          {
            name: 'inlineMath',
            level: 'inline',
            start(src) { return src.indexOf('$'); },
            tokenizer(src) {
              const match = src.match(/^\$([^$\n]+?)\$/);
              if (match) {
                return {
                  type: 'inlineMath',
                  raw: match[0],
                  text: match[1].trim()
                };
              }
            },
            renderer(token) {
              return renderMathInline(token.text);
            }
          },
          {
            name: 'blockMath',
            level: 'block',
            start(src) { return src.indexOf('$$'); },
            tokenizer(src) {
              const match = src.match(/^\$\$([\s\S]+?)\$\$/);
              if (match) {
                return {
                  type: 'blockMath',
                  raw: match[0],
                  text: match[1].trim()
                };
              }
            },
            renderer(token) {
              return renderMathBlock(token.text);
            }
          }
        ]
      });
    } catch (e) {
      console.warn('Math extension registration failed:', e);
    }
  }

  /**
   * 渲染行内数学公式
   */
  function renderMathInline(expr) {
    if (typeof katex !== 'undefined') {
      try {
        return katex.renderToString(expr, { throwOnError: false, displayMode: false, trust: true });
      } catch (e) {
        return `<span class="math-inline">${escapeHtml(expr)}</span>`;
      }
    }
    return `<span class="math-inline">${escapeHtml(expr)}</span>`;
  }

  /**
   * 渲染块级数学公式
   */
  function renderMathBlock(expr) {
    if (typeof katex !== 'undefined') {
      try {
        return katex.renderToString(expr, { throwOnError: false, displayMode: true, trust: true });
      } catch (e) {
        return `<div class="math-block">${escapeHtml(expr)}</div>`;
      }
    }
    return `<div class="math-block">${escapeHtml(expr)}</div>`;
  }

  /**
   * HTML 转义
   */
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  /**
   * 加载并渲染 Markdown 文件
   */
  async function loadAndRender(filePath, displayName) {
    // 取消正在进行的请求
    if (currentAbortController) {
      currentAbortController.abort();
    }
    currentAbortController = new AbortController();

    const contentEl = document.getElementById('md-content');
    const loadingEl = document.getElementById('loading-indicator');
    const tocEl = document.getElementById('article-toc');

    // 显示加载状态
    contentEl.innerHTML = '';
    loadingEl.classList.remove('hidden');

    const currentFileName = displayName || filePath.split('/').pop();

    try {
      const response = await fetch(filePath, {
        signal: currentAbortController.signal
      });

      if (!response.ok) {
        throw new Error(`加载失败 (${response.status})`);
      }

      const markdown = await response.text();

      // 确保数学扩展已注册
      ensureMathExtension();

      // 使用 marked 渲染
      const html = marked.parse(markdown, {
        breaks: true,
        gfm: true
      });

      // 为标题添加 ID
      const processedHtml = addHeadingIds(html);

      // 渲染内容
      contentEl.innerHTML = processedHtml;

      // 生成文章目录
      generateToc(contentEl, tocEl);

      // 高亮代码块
      if (typeof hljs !== 'undefined') {
        contentEl.querySelectorAll('pre code').forEach(block => {
          hljs.highlightElement(block);
        });
      }

      // 更新阅读进度
      updateReadingProgress();

      // 注入 AI 上下文
      if (typeof AIAssistant !== 'undefined' && AIAssistant.setContext) {
        AIAssistant.setContext(
          currentFileName || filePath.split('/').pop(),
          markdown,
          filePath
        );
      }

    } catch (err) {
      if (err.name === 'AbortError') return;
      contentEl.innerHTML = `
        <div class="error-state">
          <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" stroke-width="1.5">
            <circle cx="12" cy="12" r="10"/>
            <path d="M12 8v4M12 16h.01"/>
          </svg>
          <h3>文档加载失败</h3>
          <p>${err.message}</p>
          <button onclick="location.reload()" class="btn-retry">重试</button>
        </div>
      `;
    } finally {
      loadingEl.classList.add('hidden');
      currentAbortController = null;
    }
  }

  /**
   * 为标题元素添加 id 属性以支持锚点
   */
  function addHeadingIds(html) {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;

    const headings = tempDiv.querySelectorAll('h1, h2, h3, h4');
    const usedIds = new Set();

    headings.forEach(h => {
      const baseId = h.textContent
        .trim()
        .replace(/[^\w\u4e00-\u9fff]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')
        .toLowerCase();

      let id = baseId;
      let counter = 1;
      while (usedIds.has(id)) {
        id = `${baseId}-${counter++}`;
      }
      usedIds.add(id);
      h.id = id;
    });

    return tempDiv.innerHTML;
  }

  /**
   * 生成文章内目录
   */
  function generateToc(contentEl, tocEl) {
    const headings = contentEl.querySelectorAll('h2, h3');

    if (headings.length === 0) {
      tocEl.innerHTML = '';
      return;
    }

    let html = '<nav class="toc-nav"><span class="toc-label">目录</span><ul class="toc-list">';
    headings.forEach(h => {
      if (!h.id) return;
      const level = parseInt(h.tagName.substring(1));
      const indent = level - 2;
      html += `<li class="toc-item toc-level-${indent}" data-target="${h.id}">
        <a href="#${h.id}">${h.textContent}</a>
      </li>`;
    });
    html += '</ul></nav>';

    tocEl.innerHTML = html;

    // 点击平滑滚动
    tocEl.querySelectorAll('.toc-item a').forEach(a => {
      a.addEventListener('click', e => {
        e.preventDefault();
        const targetId = a.getAttribute('href').slice(1);
        const target = document.getElementById(targetId);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          // 更新 URL hash 不触发滚动
          history.pushState(null, '', `#${targetId}`);
        }
      });
    });

    // 滚动时高亮当前目录项
    setupTocScrollSpy(tocEl);
  }

  /**
   * 滚动监听高亮当前目录
   */
  function setupTocScrollSpy(tocEl) {
    const tocLinks = tocEl.querySelectorAll('.toc-item');
    const headings = [];
    tocLinks.forEach(link => {
      const id = link.dataset.target;
      const el = document.getElementById(id);
      if (el) headings.push({ id, el, link });
    });

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          tocLinks.forEach(l => l.classList.remove('is-visible'));
          const matched = headings.find(h => h.el === entry.target);
          if (matched) matched.link.classList.add('is-visible');
        }
      });
    }, { rootMargin: '-80px 0px -70% 0px' });

    headings.forEach(h => observer.observe(h.el));
  }

  /**
   * 阅读进度条更新
   */
  function updateReadingProgress() {
    const progressBar = document.getElementById('reading-progress');
    if (!progressBar) return;

    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min((scrollTop / docHeight) * 100, 100) : 0;
      progressBar.style.width = `${progress}%`;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
  }

  return { loadAndRender };
})();