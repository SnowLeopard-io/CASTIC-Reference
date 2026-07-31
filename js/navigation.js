/**
 * ============================================================
 *  navigation.js — 侧边栏导航模块
 *  负责：渲染树形目录、展开/折叠、文件选中高亮
 * ============================================================
 */
const Navigation = (() => {
  let currentFileId = null;
  let onFileSelectCallback = null;

  /**
   * 渲染侧边栏树形目录
   */
  function render(sections) {
    const sidebar = document.getElementById('sidebar-tree');
    if (!sidebar) return;

    sidebar.innerHTML = sections.map(section => `
      <div class="nav-section" data-section-id="${section.id}">
        <button class="nav-section-header" aria-expanded="false">
          <span class="nav-section-title">${section.title}</span>
          <span class="nav-section-count">${section.files.length}</span>
          <svg class="nav-chevron" viewBox="0 0 16 16" width="14" height="14">
            <path fill="currentColor" d="M5.5 3.5L10 8l-4.5 4.5" stroke="currentColor" stroke-width="1.5" fill="none"/>
          </svg>
        </button>
        <div class="nav-section-body" hidden>
          <ul class="nav-file-list">
            ${section.files.map((file, index) => `
              <li class="nav-file-item" data-file-id="${file.id}">
                <button class="nav-file-link">
                  <span class="nav-file-index">${String(index + 1).padStart(2, '0')}</span>
                  <span class="nav-file-name">${file.title}</span>
                </button>
              </li>
            `).join('')}
          </ul>
        </div>
      </div>
    `).join('');

    bindEvents();
  }

  /**
   * 绑定交互事件
   */
  function bindEvents() {
    document.querySelectorAll('.nav-section-header').forEach(header => {
      header.addEventListener('click', () => {
        const section = header.closest('.nav-section');
        const body = section.querySelector('.nav-section-body');
        const isExpanded = header.getAttribute('aria-expanded') === 'true';

        header.setAttribute('aria-expanded', !isExpanded);
        body.hidden = isExpanded;
        section.classList.toggle('is-expanded', !isExpanded);
      });
    });

    document.querySelectorAll('.nav-file-link').forEach(link => {
      link.addEventListener('click', () => {
        const item = link.closest('.nav-file-item');
        const fileId = item.dataset.fileId;
        selectFile(fileId);
        if (onFileSelectCallback) onFileSelectCallback(fileId);
      });
    });
  }

  /**
   * 选中某个文件（高亮）
   */
  function selectFile(fileId) {
    currentFileId = fileId;

    document.querySelectorAll('.nav-file-item.is-active').forEach(el => {
      el.classList.remove('is-active');
    });

    const target = document.querySelector(`.nav-file-item[data-file-id="${fileId}"]`);
    if (target) {
      target.classList.add('is-active');

      const section = target.closest('.nav-section');
      if (section) {
        const header = section.querySelector('.nav-section-header');
        const body = section.querySelector('.nav-section-body');
        header.setAttribute('aria-expanded', 'true');
        body.hidden = false;
        section.classList.add('is-expanded');
      }

      target.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }

  function onFileSelect(callback) {
    onFileSelectCallback = callback;
  }

  function getCurrentFileId() {
    return currentFileId;
  }

  return { render, selectFile, onFileSelect, getCurrentFileId };
})();
