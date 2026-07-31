/**
 * ============================================================
 *  ai-assistant.js — AI 助手模块
 *  右侧可折叠面板，自动注入当前文档上下文，支持流式对话
 * ============================================================
 */
const AIAssistant = (() => {

  const API_BASE = 'https://api.moark.com/v1';
  const MODEL = 'DeepSeek-V4-Flash';
  const CONTEXT_MAX_CHARS = 8000;

  let currentContext = null;      // { title, content, source }
  let conversationHistory = [];  // [{ role, content }]
  let isStreaming = false;
  let abortController = null;
  let lastUserMessage = '';

  /* ========== 初始化 ========== */
  function init() {
    injectPanel();
    bindPanelEvents();
    checkApiKey();
  }

  function injectPanel() {
    const panel = document.createElement('div');
    panel.id = 'ai-panel';
    panel.className = 'ai-panel is-collapsed';
    panel.innerHTML = `
      <div class="ai-panel-toggle" title="AI 助手">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M12 2a7 7 0 017 7c0 2.5-1 4.5-2.5 6l.5 3.5-3.5-1.5L12 20l-1.5-3L7 18.5 7.5 15C6 13.5 5 11.5 5 9a7 7 0 017-7z"/>
          <circle cx="9" cy="10" r="1" fill="currentColor"/>
          <circle cx="15" cy="10" r="1" fill="currentColor"/>
          <path d="M10 13c.5.5 1.5 1 2 1s1.5-.5 2-1"/>
        </svg>
      </div>

      <div class="ai-panel-body">
        <div class="ai-panel-header">
          <div class="ai-panel-title">
            <div class="ai-title-icon">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M12 2a7 7 0 017 7c0 2.5-1 4.5-2.5 6l.5 3.5-3.5-1.5L12 20l-1.5-3L7 18.5 7.5 15C6 13.5 5 11.5 5 9a7 7 0 017-7z"/>
                <circle cx="9" cy="10" r="1" fill="currentColor"/>
                <circle cx="15" cy="10" r="1" fill="currentColor"/>
              </svg>
            </div>
            <div>
              <div class="ai-title-text">AI 助手</div>
              <div class="ai-context-label" id="ai-context-label">未加载文档</div>
            </div>
          </div>
          <div class="ai-panel-header-actions">
            <button class="ai-header-btn" id="ai-settings-btn" title="设置 API Key">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="3"/>
                <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>
              </svg>
            </button>
            <button class="ai-header-btn" id="ai-clear-btn" title="清空对话">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6l-2 14a2 2 0 01-2 2H9a2 2 0 01-2-2L5 6"/>
                <path d="M10 11v6M14 11v6"/>
                <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
              </svg>
            </button>
            <button class="ai-header-btn" id="ai-close-btn" title="收起面板">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="9 18 15 12 9 6"/>
              </svg>
            </button>
          </div>
        </div>

        <div class="ai-chat" id="ai-chat">
          <div class="ai-empty-state" id="ai-empty">
            <div class="ai-empty-icon">
              <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
              </svg>
            </div>
            <div class="ai-empty-title">AI 助手已就绪</div>
            <div class="ai-empty-desc">打开任意文档后，AI 会自动注入上下文。<br>试着问我关于当前文档的问题吧。</div>
            <div class="ai-empty-suggestions" id="ai-suggestions"></div>
          </div>
        </div>

        <div class="ai-input-area">
          <div class="ai-input-wrap">
            <textarea id="ai-input" class="ai-input" placeholder="向 AI 提问... (Enter 发送, Shift+Enter 换行)" rows="1"></textarea>
            <div class="ai-input-actions">
              <button id="ai-send-btn" class="ai-send-btn" title="发送">
                <svg class="ai-send-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="22" y1="2" x2="11" y2="13"/>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                </svg>
                <svg class="ai-stop-icon" viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                  <rect x="6" y="6" width="12" height="12" rx="1"/>
                </svg>
              </button>
            </div>
          </div>
          <div class="ai-input-hint">
            <span id="ai-key-status">
              <span class="ai-key-dot"></span>
              <span class="ai-key-text">API Key 未设置</span>
            </span>
            <span class="ai-model-tag">${MODEL}</span>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(panel);
  }

  function bindPanelEvents() {
    const panel = document.getElementById('ai-panel');
    if (!panel) return;

    // 切换展开/收起
    panel.querySelector('.ai-panel-toggle').addEventListener('click', () => {
      panel.classList.toggle('is-collapsed');
    });

    panel.querySelector('#ai-close-btn').addEventListener('click', () => {
      panel.classList.add('is-collapsed');
    });

    // 设置
    panel.querySelector('#ai-settings-btn').addEventListener('click', openSettings);

    // 清空
    panel.querySelector('#ai-clear-btn').addEventListener('click', clearConversation);

    // 输入
    const input = panel.querySelector('#ai-input');
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
      }
    });
    input.addEventListener('input', autoResizeInput);

    // 发送/停止
    panel.querySelector('#ai-send-btn').addEventListener('click', () => {
      if (isStreaming) {
        stopGeneration();
      } else {
        sendMessage();
      }
    });
  }

  function autoResizeInput() {
    const input = document.getElementById('ai-input');
    if (!input) return;
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 120) + 'px';
  }

  /* ========== API Key 管理 ========== */
  function checkApiKey() {
    const key = localStorage.getItem('ai_api_key');
    const statusEl = document.getElementById('ai-key-status');
    if (statusEl) {
      if (key) {
        statusEl.classList.add('is-set');
        statusEl.querySelector('.ai-key-text').textContent = 'API Key 已设置';
      } else {
        statusEl.classList.remove('is-set');
        statusEl.querySelector('.ai-key-text').textContent = 'API Key 未设置';
      }
    }
  }

  function openSettings() {
    const currentKey = localStorage.getItem('ai_api_key') || '';
    const panel = document.createElement('div');
    panel.className = 'ai-settings-modal';
    panel.innerHTML = `
      <div class="ai-settings-backdrop"></div>
      <div class="ai-settings-dialog">
        <div class="ai-settings-header">
          <h3>API 配置</h3>
          <button class="ai-settings-close">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 6L6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>
        <div class="ai-settings-body">
          <div class="ai-settings-field">
            <label>API Base URL</label>
            <input type="text" id="ai-base-url" value="${API_BASE}" placeholder="https://api.moark.com/v1" />
          </div>
          <div class="ai-settings-field">
            <label>API Key <span class="ai-optional">(可选，已在上方配置)</span></label>
            <input type="password" id="ai-api-key" value="${currentKey}" placeholder="输入你的 API Key" autocomplete="off" />
            <div class="ai-field-hint">Key 仅保存在本地浏览器中，不会上传到任何服务器</div>
          </div>
          <div class="ai-settings-field">
            <label>模型</label>
            <input type="text" id="ai-model" value="${MODEL}" />
          </div>
        </div>
        <div class="ai-settings-footer">
          <button class="ai-btn ai-btn-secondary" id="ai-clear-key">清除 Key</button>
          <button class="ai-btn ai-btn-primary" id="ai-save-key">保存</button>
        </div>
      </div>
    `;
    document.body.appendChild(panel);

    const close = () => panel.remove();
    panel.querySelector('.ai-settings-backdrop').addEventListener('click', close);
    panel.querySelector('.ai-settings-close').addEventListener('click', close);

    panel.querySelector('#ai-save-key').addEventListener('click', () => {
      const key = panel.querySelector('#ai-api-key').value.trim();
      const base = panel.querySelector('#ai-base-url').value.trim() || API_BASE;
      const model = panel.querySelector('#ai-model').value.trim() || MODEL;
      if (key) {
        localStorage.setItem('ai_api_key', key);
      } else {
        localStorage.removeItem('ai_api_key');
      }
      localStorage.setItem('ai_api_base', base);
      localStorage.setItem('ai_model', model);
      checkApiKey();
      close();
    });

    panel.querySelector('#ai-clear-key').addEventListener('click', () => {
      localStorage.removeItem('ai_api_key');
      checkApiKey();
      panel.querySelector('#ai-api-key').value = '';
    });
  }

  /* ========== 上下文注入 ========== */
  function setContext(title, markdownContent, source) {
    currentContext = { title, content: markdownContent, source };
    const label = document.getElementById('ai-context-label');
    if (label) {
      label.textContent = `📄 ${title}`;
    }
    updateSuggestions();
  }

  function clearContext() {
    currentContext = null;
    const label = document.getElementById('ai-context-label');
    if (label) label.textContent = '未加载文档';
    updateSuggestions();
  }

  function updateSuggestions() {
    const container = document.getElementById('ai-suggestions');
    if (!container) return;
    if (!currentContext) {
      container.innerHTML = '';
      return;
    }
    const suggestions = [
      `这份文档的核心要点是什么？`,
      `请帮我总结"${currentContext.title}"的关键步骤`,
      `根据这份文档，可能遇到哪些常见问题？`,
      `如果我是选手，该如何在 30 分钟内完成这份文档的任务？`
    ];
    container.innerHTML = suggestions.map(s =>
      `<button class="ai-suggestion">${s}</button>`
    ).join('');
    container.querySelectorAll('.ai-suggestion').forEach(btn => {
      btn.addEventListener('click', () => {
        const input = document.getElementById('ai-input');
        input.value = btn.textContent;
        sendMessage();
      });
    });
  }

  /* ========== 对话 ========== */
  async function sendMessage() {
    if (isStreaming) return;
    const input = document.getElementById('ai-input');
    const text = input.value.trim();
    if (!text) return;

    const apiKey = localStorage.getItem('ai_api_key');
    if (!apiKey) {
      openSettings();
      return;
    }

    const base = localStorage.getItem('ai_api_base') || API_BASE;
    const model = localStorage.getItem('ai_model') || MODEL;

    lastUserMessage = text;
    input.value = '';
    autoResizeInput();

    // 添加用户消息
    addMessage('user', text);
    setStreamingState(true);

    // 构建消息
    const messages = buildMessages(text);

    try {
      await streamChat(messages, base, model, apiKey);
    } catch (err) {
      addMessage('error', err.message || '请求失败');
    } finally {
      setStreamingState(false);
    }
  }

  function buildMessages(userText) {
    const messages = [];

    // System prompt with context
    let systemPrompt = '你是 CASTIC Reference 平台的 AI 助手，帮助选手理解比赛文档、解答技术问题。回答要简洁、准确、有实操性。';

    if (currentContext) {
      const content = currentContext.content.length > CONTEXT_MAX_CHARS
        ? currentContext.content.slice(0, CONTEXT_MAX_CHARS) + '\n\n...(内容已截断)'
        : currentContext.content;

      systemPrompt += `\n\n--- 当前文档上下文 ---\n标题：${currentContext.title}\n\n${content}\n--- 上下文结束 ---`;
      systemPrompt += '\n\n请基于上述上下文回答选手的问题。如果上下文不够，也可以结合你的知识回答。';
    }

    messages.push({ role: 'system', content: systemPrompt });

    // 历史对话（保留最近 10 轮）
    const history = conversationHistory.slice(-10);
    messages.push(...history);

    // 当前用户消息
    messages.push({ role: 'user', content: userText });

    return messages;
  }

  async function streamChat(messages, base, model, apiKey) {
    const url = `${base}/chat/completions`;
    abortController = new AbortController();

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'X-Failover-Enabled': 'true'
      },
      body: JSON.stringify({
        model,
        messages,
        stream: true,
        max_tokens: 2048,
        temperature: 0.7,
        top_p: 0.7,
        top_k: 50,
        frequency_penalty: 1
      }),
      signal: abortController.signal
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`HTTP ${response.status}: ${errText.slice(0, 200)}`);
    }

    // 添加空的助手消息
    const assistantMsgEl = addMessage('assistant', '');
    let fullContent = '';
    let reasoningContent = '';
    let isReasoning = false;

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop();

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith('data:')) continue;
        const data = trimmed.slice(5).trim();
        if (data === '[DONE]') break;

        try {
          const json = JSON.parse(data);
          const delta = json.choices?.[0]?.delta;
          if (!delta) continue;

          // 处理推理内容
          if (delta.reasoning_content) {
            reasoningContent += delta.reasoning_content;
            if (!isReasoning) {
              isReasoning = true;
              appendToMessage(assistantMsgEl, '', true);
            }
            appendToMessage(assistantMsgEl, delta.reasoning_content, true);
          }

          // 处理正式内容
          if (delta.content) {
            if (isReasoning) {
              isReasoning = false;
              appendToMessage(assistantMsgEl, '', false);
            }
            fullContent += delta.content;
            appendToMessage(assistantMsgEl, delta.content, false);
          }
        } catch (e) {
          // 忽略解析错误
        }
      }
    }

    // 保存到对话历史
    if (fullContent || reasoningContent) {
      conversationHistory.push({
        role: 'user',
        content: lastUserMessage
      });
      conversationHistory.push({
        role: 'assistant',
        content: reasoningContent ? `<thinking>${reasoningContent}</thinking>\n\n${fullContent}` : fullContent
      });
    }

    // 渲染最终 markdown
    if (fullContent) {
      renderMessageMarkdown(assistantMsgEl);
    }
  }

  /* ========== UI 消息渲染 ========== */
  function addMessage(role, content) {
    const chat = document.getElementById('ai-chat');
    const empty = document.getElementById('ai-empty');
    if (empty) empty.hidden = true;

    const msg = document.createElement('div');
    msg.className = `ai-message ai-message-${role}`;
    msg.innerHTML = `
      <div class="ai-message-avatar">
        ${role === 'user'
          ? '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>'
          : role === 'error'
            ? '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>'
            : '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2a7 7 0 017 7c0 2.5-1 4.5-2.5 6l.5 3.5-3.5-1.5L12 20l-1.5-3L7 18.5 7.5 15C6 13.5 5 11.5 5 9a7 7 0 017-7z"/></svg>'
        }
      </div>
      <div class="ai-message-body">
        ${role === 'error'
          ? `<div class="ai-message-content ai-error">${content}</div>`
          : role === 'user'
            ? `<div class="ai-message-content">${escapeHtml(content)}</div>`
            : `<div class="ai-message-content ai-md"></div>`
        }
      </div>
    `;
    chat.appendChild(msg);
    chat.scrollTop = chat.scrollHeight;
    return msg.querySelector('.ai-message-content');
  }

  function appendToMessage(contentEl, delta, isThinking) {
    if (!contentEl) return;
    if (isThinking) {
      if (!contentEl.querySelector('.ai-thinking')) {
        const th = document.createElement('div');
        th.className = 'ai-thinking';
        th.innerHTML = '<div class="ai-thinking-label">思考中...</div><div class="ai-thinking-content"></div>';
        contentEl.appendChild(th);
      }
      const thContent = contentEl.querySelector('.ai-thinking-content');
      thContent.textContent += delta;
    } else {
      if (contentEl.querySelector('.ai-thinking')) {
        const thinkingEl = contentEl.querySelector('.ai-thinking');
        thinkingEl.classList.add('is-done');
      }
      if (!contentEl.querySelector('.ai-main-content')) {
        const main = document.createElement('div');
        main.className = 'ai-main-content';
        contentEl.appendChild(main);
      }
      const mainContent = contentEl.querySelector('.ai-main-content');
      mainContent.textContent += delta;
    }
    const chat = document.getElementById('ai-chat');
    chat.scrollTop = chat.scrollHeight;
  }

  function renderMessageMarkdown(contentEl) {
    if (!contentEl || typeof marked === 'undefined') return;
    const thinkingContent = contentEl.querySelector('.ai-thinking-content')?.textContent || '';
    const mainText = contentEl.querySelector('.ai-main-content')?.textContent || contentEl.textContent;
    contentEl.innerHTML = '';
    if (thinkingContent) {
      const th = document.createElement('div');
      th.className = 'ai-thinking is-done';
      th.innerHTML = `<div class="ai-thinking-label">思考过程</div><div class="ai-thinking-content">${escapeHtml(thinkingContent)}</div>`;
      contentEl.appendChild(th);
    }
    const main = document.createElement('div');
    main.className = 'ai-main-content ai-md';
    main.innerHTML = marked.parse(mainText);
    contentEl.appendChild(main);

    // 代码高亮
    if (typeof hljs !== 'undefined') {
      main.querySelectorAll('pre code').forEach(block => hljs.highlightElement(block));
    }
  }

  function setStreamingState(streaming) {
    isStreaming = streaming;
    const btn = document.getElementById('ai-send-btn');
    const input = document.getElementById('ai-input');
    if (streaming) {
      btn.classList.add('is-streaming');
      btn.title = '停止生成';
      input.disabled = true;
    } else {
      btn.classList.remove('is-streaming');
      btn.title = '发送';
      input.disabled = false;
      input.focus();
    }
  }

  function stopGeneration() {
    if (abortController) {
      abortController.abort();
      abortController = null;
    }
  }

  function clearConversation() {
    conversationHistory = [];
    const chat = document.getElementById('ai-chat');
    chat.innerHTML = '';
    // 重新注入欢迎态
    const empty = document.createElement('div');
    empty.className = 'ai-empty-state';
    empty.id = 'ai-empty';
    empty.innerHTML = `
      <div class="ai-empty-icon">
        <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
        </svg>
      </div>
      <div class="ai-empty-title">对话已清空</div>
      <div class="ai-empty-desc">可以开始新的对话了</div>
      <div class="ai-empty-suggestions" id="ai-suggestions"></div>
    `;
    chat.appendChild(empty);
    updateSuggestions();
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  return { init, setContext, clearContext };
})();
