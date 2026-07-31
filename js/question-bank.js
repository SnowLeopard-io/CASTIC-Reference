/**
 * ============================================================
 *  question-bank.js — 题库页面主控
 *  负责：题库导航渲染、题目选择、MD 加载
 *  与 knowledge-base.js 结构一致，复用相同 DOM ID
 * ============================================================
 */
const QbApp = (() => {
  let currentFileId = null;

  function init() {
    Navigation.render(QUESTION_BANK.sections);
    Navigation.onFileSelect(handleFileSelect);

    const hashFile = location.hash.slice(1);
    if (hashFile) {
      openFile(hashFile);
    } else {
      showWelcome();
    }

    window.addEventListener('popstate', () => {
      const id = location.hash.slice(1);
      if (id) {
        openFile(id);
      } else {
        showWelcome();
      }
    });
  }

  function showWelcome() {
    currentFileId = null;
    Navigation.selectFile(null);
    const breadcrumbSection = document.getElementById('breadcrumb-section');
    const breadcrumbFile = document.getElementById('breadcrumb-file');
    if (breadcrumbSection) breadcrumbSection.textContent = '题库';
    if (breadcrumbFile) breadcrumbFile.textContent = '开始训练';
    const contentEl = document.getElementById('md-content');
    if (contentEl) {
      contentEl.innerHTML = document.getElementById('welcome-template')?.innerHTML || '';
      contentEl.querySelectorAll('[data-qb-file]').forEach(link => {
        link.addEventListener('click', (e) => {
          e.preventDefault();
          openFile(link.dataset.qbFile);
        });
      });
    }
  }

  async function openFile(fileId) {
    currentFileId = fileId;

    let targetFile = null;
    let sectionTitle = '';
    for (const section of QUESTION_BANK.sections) {
      const found = section.files.find(f => f.id === fileId);
      if (found) {
        targetFile = found;
        sectionTitle = section.title;
        break;
      }
    }

    if (!targetFile) return;

    const fullPath = `${QUESTION_BANK.repoBase}/${targetFile.path}`;

    Navigation.selectFile(fileId);
    document.getElementById('breadcrumb-section').textContent = sectionTitle;
    document.getElementById('breadcrumb-file').textContent = targetFile.title;

    await MarkdownRenderer.loadAndRender(fullPath, targetFile.title);
    history.pushState(null, '', `#${fileId}`);

    const sidebar = document.getElementById('sidebar');
    const menuBtn = document.getElementById('menu-btn');
    if (sidebar) sidebar.classList.remove('is-open');
    if (menuBtn) menuBtn.classList.remove('is-active');
  }

  function handleFileSelect(fileId) {
    openFile(fileId);
  }

  return { init, openFile };
})();

document.addEventListener('DOMContentLoaded', QbApp.init);
