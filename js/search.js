/**
 * ============================================================
 *  search.js — 全文搜索模块
 *  负责：跨文档搜索、高亮匹配结果、结果导航
 * ============================================================
 */
const Search = (() => {
  let searchIndex = [];
  let isIndexing = false;
  let currentResults = [];

  /**
   * 获取当前页面的数据源（知识库 or 题库）
   */
  function getDataSource() {
    if (typeof QUESTION_BANK !== 'undefined') return QUESTION_BANK;
    if (typeof KNOWLEDGE_BASE !== 'undefined') return KNOWLEDGE_BASE;
    return null;
  }

  /**
   * 构建搜索索引（预加载所有文件内容）
   */
  async function buildIndex() {
    if (isIndexing) return;
    isIndexing = true;

    const indexStatus = document.getElementById('search-status');
    if (indexStatus) indexStatus.textContent = '正在建立索引…';

    const dataSource = getDataSource();
    if (!dataSource) { isIndexing = false; return; }

    const allFiles = [];
    dataSource.sections.forEach(section => {
      section.files.forEach(file => {
        allFiles.push({
          ...file,
          sectionTitle: section.title,
          content: ''
        });
      });
    });

    // 并行加载所有文件
    const loadPromises = allFiles.map(async (file) => {
      try {
        const fullPath = `${dataSource.repoBase}/${file.path}`;
        const resp = await fetch(fullPath);
        if (resp.ok) {
          file.content = await resp.text();
        }
      } catch (e) {
        // 静默失败，跳过此文件索引
      }
    });

    await Promise.allSettled(loadPromises);
    searchIndex = allFiles;

    if (indexStatus) indexStatus.textContent = `已索引 ${searchIndex.length} 篇文档`;
    isIndexing = false;
  }

  /**
   * 执行搜索
   */
  function search(query) {
    if (!query || query.trim().length === 0) {
      currentResults = [];
      renderResults([]);
      return;
    }

    const q = query.trim().toLowerCase();
    const results = [];

    searchIndex.forEach(file => {
      if (!file.content) return;

      const lines = file.content.split('\n');
      let matchCount = 0;
      const snippets = [];

      lines.forEach((line, i) => {
        if (line.toLowerCase().includes(q)) {
          matchCount++;
          if (snippets.length < 3) {
            snippets.push({
              lineNum: i + 1,
              text: line.trim().substring(0, 120)
            });
          }
        }
      });

      if (matchCount > 0) {
        results.push({
          file,
          matchCount,
          snippets
        });
      }
    });

    // 按匹配数量排序
    results.sort((a, b) => b.matchCount - a.matchCount);
    currentResults = results;
    renderResults(results, q);

    return results;
  }

  /**
   * 渲染搜索结果
   */
  function renderResults(results, query) {
    const panel = document.getElementById('search-results');
    const count = document.getElementById('search-count');

    if (!panel) return;

    if (results.length === 0) {
      panel.innerHTML = '<div class="search-empty">未找到匹配内容</div>';
      if (count) count.textContent = '0';
      return;
    }

    if (count) count.textContent = results.length;

    panel.innerHTML = results.map((result, idx) => `
      <div class="search-result-item" data-file-id="${result.file.id}" tabindex="0">
        <div class="search-result-header">
          <span class="search-result-section">${result.file.sectionTitle}</span>
          <span class="search-result-matches">${result.matchCount} 处匹配</span>
        </div>
        <div class="search-result-title">${result.file.title}</div>
        <div class="search-result-snippets">
          ${result.snippets.map(s => `
            <div class="search-snippet">
              <span class="search-snippet-line">第 ${s.lineNum} 行</span>
              ${highlightText(s.text, query)}
            </div>
          `).join('')}
        </div>
      </div>
    `).join('');

    // 点击结果跳转
    panel.querySelectorAll('.search-result-item').forEach(item => {
      item.addEventListener('click', () => {
        const fileId = item.dataset.fileId;
        if (typeof QbApp !== 'undefined' && QbApp.openFile) {
          QbApp.openFile(fileId);
        } else if (typeof KbApp !== 'undefined' && KbApp.openFile) {
          KbApp.openFile(fileId);
        } else if (typeof App !== 'undefined' && App.openFile) {
          App.openFile(fileId);
        }
        closeSearch();
      });
    });
  }

  /**
   * 高亮文本中的搜索词
   */
  function highlightText(text, query) {
    if (!query) return text;
    const regex = new RegExp(`(${escapeRegex(query)})`, 'gi');
    return text.replace(regex, '<mark>$1</mark>');
  }

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function openSearch() {
    const overlay = document.getElementById('search-overlay');
    const input = document.getElementById('search-input');
    if (overlay) overlay.classList.add('is-open');
    if (input) {
      input.value = '';
      input.focus();
    }
    renderResults([]);

    if (searchIndex.length === 0) {
      buildIndex();
    }
  }

  function closeSearch() {
    const overlay = document.getElementById('search-overlay');
    if (overlay) overlay.classList.remove('is-open');
  }

  return {
    buildIndex,
    search,
    openSearch,
    closeSearch
  };
})();