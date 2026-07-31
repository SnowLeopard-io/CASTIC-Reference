/**
 * ============================================================
 *  shared.js — 跨页面共享逻辑
 *  统一顶部栏、主题切换、键盘快捷键、搜索入口等
 *  所有页面共用，配置 NAV_ITEMS 即可增改导航项
 * ============================================================
 */

/* ---- 站点导航配置（唯一数据源） ---- */
const SITE_NAV = {
  brand: { text: 'CASTIC Reference', icon: '◆' },
  items: [
    { id: 'home',        label: '首页',       href: 'index.html' },
    { id: 'knowledge',   label: '知识库',     href: 'knowledge-base.html' },
    { id: 'questions',   label: '题库',       href: 'question-bank.html' },
    { id: 'templates',   label: '模板下载',   href: 'templates.html' }
  ]
};

/* ---- 页面 ID → 激活项映射 ---- */
const PAGE_ACTIVE_MAP = {
  'index.html': 'home',
  'knowledge-base.html': 'knowledge',
  'question-bank.html': 'questions',
  'templates.html': 'templates'
};

const Shared = (() => {

  function init() {
    initHeader();
    initTheme();
    initKeyboardShortcuts();
    initSearchEvents();
    initUIEvents();
    initBackToTop();
  }

  /* ---- 统一顶部栏 ---- */
  function initHeader() {
    const slot = document.getElementById('header-slot');
    if (!slot) return;

    // 检测是否需要渲染搜索按钮（由页面在 slot 内预置 #search-btn 作为占位标记）
    const hasSearch = !!slot.querySelector('#search-btn');

    const currentPage = location.pathname.split('/').pop() || 'index.html';
    const activeId = PAGE_ACTIVE_MAP[currentPage] || '';

    const navHtml = SITE_NAV.items.map(item => {
      const isActive = item.id === activeId;
      return `<a href="${item.href}"${isActive ? ' class="is-active"' : ''}>${item.label}</a>`;
    }).join('');

    const searchHtml = hasSearch ? `
      <button id="search-btn" class="header-btn search-trigger" aria-label="搜索">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8"/>
          <path d="M21 21l-4.35-4.35"/>
        </svg>
        <span class="search-hint">搜索</span>
        <kbd class="search-kbd">Ctrl+K</kbd>
      </button>
    ` : '';

    slot.innerHTML = `
      <header class="site-header">
        <div class="header-inner">
          <a href="index.html" class="header-logo">
            <span class="logo-icon">${SITE_NAV.brand.icon}</span>
            <span class="logo-text">${SITE_NAV.brand.text}</span>
          </a>
          <nav class="header-nav">${navHtml}</nav>
          <div class="header-actions">
            ${searchHtml}
            <button id="theme-btn" class="header-btn" aria-label="切换主题">
              <span class="theme-icon"></span>
            </button>
          </div>
        </div>
      </header>
    `;
  }

  /* ---- 主题切换 ---- */
  function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);

    const themeBtn = document.getElementById('theme-btn');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('theme', next);
        updateThemeIcon(next);
      });
    }
  }

  function updateThemeIcon(theme) {
    const icon = document.querySelector('#theme-btn .theme-icon');
    if (!icon) return;
    if (theme === 'dark') {
      icon.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>';
    } else {
      icon.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>';
    }
  }

  /* ---- 键盘快捷键 ---- */
  function initKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        if (typeof Search !== 'undefined') Search.openSearch();
      }
      if (e.key === 'Escape') {
        if (typeof Search !== 'undefined') Search.closeSearch();
      }
    });
  }

  /* ---- 搜索事件 ---- */
  function initSearchEvents() {
    const searchBtn = document.getElementById('search-btn');
    const searchOverlay = document.getElementById('search-overlay');
    const searchClose = document.getElementById('search-close');
    const searchInput = document.getElementById('search-input');

    if (searchBtn) {
      searchBtn.addEventListener('click', () => {
        if (typeof Search !== 'undefined') Search.openSearch();
      });
    }

    if (searchClose) {
      searchClose.addEventListener('click', () => {
        if (typeof Search !== 'undefined') Search.closeSearch();
      });
    }

    if (searchOverlay) {
      searchOverlay.addEventListener('click', (e) => {
        if (e.target === searchOverlay && typeof Search !== 'undefined') {
          Search.closeSearch();
        }
      });
    }

    let searchTimer = null;
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(() => {
          if (typeof Search !== 'undefined') Search.search(searchInput.value);
        }, 200);
      });

      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && typeof Search !== 'undefined') Search.closeSearch();
        if (e.key === 'Enter') {
          const firstResult = document.querySelector('.search-result-item');
          if (firstResult) firstResult.click();
        }
      });
    }
  }

  /* ---- UI 通用事件 ---- */
  function initUIEvents() {
    const menuBtn = document.getElementById('menu-btn');
    const sidebar = document.getElementById('sidebar');
    if (menuBtn && sidebar) {
      menuBtn.addEventListener('click', () => {
        sidebar.classList.toggle('is-open');
        menuBtn.classList.toggle('is-active');
      });
    }

    const mainContent = document.getElementById('main-content');
    if (mainContent) {
      mainContent.addEventListener('click', () => {
        if (sidebar) sidebar.classList.remove('is-open');
        if (menuBtn) menuBtn.classList.remove('is-active');
      });
    }
  }

  /* ---- 回到顶部 ---- */
  function initBackToTop() {
    const backToTop = document.getElementById('back-to-top');
    if (!backToTop) return;
    window.addEventListener('scroll', () => {
      backToTop.classList.toggle('is-visible', window.scrollY > 400);
    }, { passive: true });
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', Shared.init);