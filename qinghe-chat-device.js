(function () {
  'use strict';

  const qinghe = window.MedAxisQinghe = window.MedAxisQinghe || {};
  const avatar = './qinghe-avatar.svg';
  const icons = {
    history: '<path d="M3 12a9 9 0 1 1 3.2 6.9M3 5v7h7m2-5v5l3 2"/>',
    newChat: '<path d="M7 19.1 3 21l1.3-4.6A8.5 8.5 0 1 1 7 19.1ZM12 8v8m-4-4h8"/>',
    target: '<circle cx="12" cy="12" r="9" stroke-dasharray="2 3"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="1.4"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    chat: '<path d="m5 17-2 4 4.5-1.5A8.4 8.4 0 1 0 5 17Zm4-5h.01m3 0h.01m3 0h.01"/>',
    photo: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="9" r="1.5"/><path d="m4 17 5-5 4 4 3-3 4 4"/>',
    mic: '<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M6 11v1a6 6 0 0 0 12 0v-1m-6 7v3m-3 0h6"/>',
    up: '<path d="M12 20V4m-7 7 7-7 7 7"/>',
    back: '<path d="m15 5-7 7 7 7"/>',
    arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
    chevron: '<path d="m9 5 7 7-7 7"/>',
    bluetooth: '<path d="m6 7 12 10-6 5V2l6 5L6 17"/>',
    posture: '<path d="M3 20h18M5 17l4-8 4 5 6-10"/>',
    bell: '<path d="M3 17h18l-2-3v-3a7 7 0 0 0-14 0v3zm7 4h4m-2-18V2"/>',
    sync: '<path d="M20 10a8 8 0 0 0-14-5L3 8m0-5v5h5m-4 6a8 8 0 0 0 14 5l3-3m0 5v-5h-5"/>',
    shield: '<path d="M12 3 5 6v5c0 4 3 7 7 9 4-2 7-5 7-9V6zm-3 9 2 2 4-4"/>'
  };
  const icon = name => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + icons[name] + '</svg>';
  const escape = value => String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
  const durationOptions = ['刚开始', '几小时', '1–3 天', '3 天以上'];
  let activeSession = null;
  let sessions = [];

  function recordKey(record) {
    return record ? JSON.stringify([record.part, record.range, record.rangeDescription, record.score, record.saved ? record.id : null]) : '';
  }

  function startSession(record) {
    activeSession = { record: record ? { ...record } : null, messages: [] };
    sessions = [activeSession, ...sessions.filter(session => session.messages.length)].slice(0, 8);
  }

  function mountChat(container, record) {
    if (!activeSession || recordKey(activeSession.record) !== recordKey(record)) startSession(record);

    container.innerHTML = [
      '<section class="qh-cd qh-cd-chat" aria-labelledby="qh-chat-title">',
      '<header class="qh-cd-header">',
      '<div class="qh-cd-identity"><div class="qh-cd-avatar qh-cd-avatar--badge"><img alt="" src="' + avatar + '"></div>',
      '<span class="qh-cd-name">小禾</span><span class="qh-cd-chip">智能健康伙伴</span></div>',
      '<div class="qh-cd-header-actions">',
      '<button class="qh-cd-circle" type="button" data-action="history" aria-label="本页对话记录" aria-expanded="false" aria-controls="qh-chat-history">' + icon('history') + '</button>',
      '<button class="qh-cd-circle" type="button" data-action="new" aria-label="新建对话">' + icon('newChat') + '</button></div>',
      '<div class="qh-cd-history qh-cd-glass" id="qh-chat-history" hidden></div></header>',
      '<div class="qh-cd-chat-hero"><div class="qh-cd-chat-copy">',
      '<p class="qh-cd-eyebrow"><i></i> 你好，我是小禾</p>',
      '<h1 id="qh-chat-title">和小禾聊聊，<br> 身体的<span>小信号</span>。</h1></div>',
      '<div class="qh-cd-orbit" aria-hidden="true"><img alt="" src="' + avatar + '"></div></div>',
      '<div class="qh-cd-record qh-cd-glass" hidden></div>',
      '<div class="qh-cd-thread" role="log" aria-label="对话消息" aria-live="polite"></div>',
      '<div class="qh-cd-suggestions"></div>',
      '<div class="qh-cd-chat-footer">',
      '<form class="qh-cd-composer"><div class="qh-cd-input-shell">',
      '<button class="qh-cd-circle qh-cd-mic" type="button" data-action="mic" aria-label="语音输入">' + icon('mic') + '</button>',
      '<input class="qh-cd-input" type="text" name="message" maxlength="500" placeholder="说说现在的感受…" aria-label="说说现在的感受" autocomplete="off" required>',
      '<button class="qh-cd-photo" type="button" data-action="photo" aria-label="添加照片">' + icon('photo') + '</button></div>',
      '<button class="qh-cd-primary qh-cd-send" type="submit" aria-label="发送消息">' + icon('up') + '</button></form>',
      '<p class="qh-cd-feedback" role="status" hidden></p>',
      '<p class="qh-cd-note">本地对话示例。小禾的建议仅供参考，不能替代医生诊断。</p></div></section>'
    ].join('');

    const chat = container.querySelector('.qh-cd-chat');
    const recordCard = chat.querySelector('.qh-cd-record');
    const thread = chat.querySelector('.qh-cd-thread');
    const suggestions = chat.querySelector('.qh-cd-suggestions');
    const input = chat.querySelector('.qh-cd-input');
    const feedback = chat.querySelector('.qh-cd-feedback');
    const history = chat.querySelector('.qh-cd-history');
    const historyButton = chat.querySelector('[data-action="history"]');
    const form = chat.querySelector('form');

    function renderRecord() {
      const item = activeSession.record;
      recordCard.hidden = !item;
      recordCard.innerHTML = item ? [
        '<span class="qh-cd-record-icon">' + icon('target') + '</span>',
        '<span class="qh-cd-record-copy"><small>本次咨询 · 你的不适记录</small>',
        '<strong>' + escape(item.part) + ' · ' + escape(item.range) + '不适 · 疼痛 ' + escape(item.score) + ' 分</strong></span>',
        '<span class="qh-cd-record-state">' + (item.saved ? icon('check') + ' 已记录' : '仅本次咨询') + '</span>'
      ].join('') : '';
    }

    function renderMessage(message) {
      const own = message.speaker === 'user';
      const bubble = document.createElement('div');
      bubble.className = 'qh-cd-message' + (own ? ' qh-cd-message--user' : '');
      bubble.innerHTML = (own ? '' : '<div class="qh-cd-avatar qh-cd-avatar--small"><img alt="" src="' + avatar + '"></div>') +
        '<div class="qh-cd-bubble"><small>' + (own ? '你' : '小禾 · 刚刚') + '</small><p></p></div>';
      bubble.querySelector('p').textContent = message.text;
      thread.append(bubble);
    }

    function renderConversation() {
      renderRecord();
      thread.replaceChildren();
      const intro = activeSession.record ?
        '收到你的记录了，这种不适感是从什么时候开始的呢？' :
        '你好，我是小禾。你可以告诉我哪里不舒服，或者说说今天身体有什么变化。';
      renderMessage({ speaker: 'assistant', text: intro });
      activeSession.messages.forEach(renderMessage);

      const labels = activeSession.record ? durationOptions : ['有点不舒服', '想记录今天的感受', '不知道怎么描述'];
      suggestions.hidden = activeSession.messages.length > 0;
      suggestions.innerHTML = '<div class="qh-cd-replies">' + labels.map(label =>
        '<button class="qh-cd-pill" type="button" data-reply="' + escape(label) + '">' + escape(label) + '</button>').join('') +
        '</div><p class="qh-cd-hint">' + icon('chat') + ' 点选一个回答，也可以按你的方式说</p>';
    }

    function showFeedback(text) {
      feedback.textContent = text;
      feedback.hidden = !text;
    }

    function sendMessage(text) {
      const message = String(text).trim();
      if (!message) {
        showFeedback('先写下你想说的话，再发送。');
        return;
      }
      showFeedback('');
      let prompt;
      if (activeSession.record && activeSession.messages.length === 0) {
        prompt = '记下了。你可以再说说，不适是一直持续，还是只在某些动作时出现？';
      } else if (activeSession.messages.length % 4 === 0) {
        prompt = '记下你的描述了。可以再补充一下开始时间、具体部位或哪些动作会让不适更明显。';
      } else {
        prompt = '这些信息可以帮你回顾变化。你也可以记下不适是否影响日常活动，必要时把记录带给医生。';
      }
      activeSession.messages.push({ speaker: 'user', text: message }, { speaker: 'assistant', text: prompt });
      activeSession.messages.slice(-2).forEach(renderMessage);
      suggestions.hidden = true;
      thread.lastElementChild.scrollIntoView({ block: 'nearest' });
    }

    function toggleHistory(open) {
      history.hidden = !open;
      historyButton.setAttribute('aria-expanded', String(open));
      if (!open) return;
      const past = sessions.map((session, index) => [session, index]).filter(([session]) => session.messages.length);
      history.innerHTML = '<strong>本次打开后的对话</strong>' + (past.length ? past.map(([session, index]) =>
        '<button type="button" data-session="' + index + '">' + escape(session.messages[0].text) + '</button>').join('') :
        '<p>还没有对话记录。</p>');
    }

    chat.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button.dataset.action === 'history') {
        toggleHistory(history.hidden);
      } else if (button.dataset.action === 'new') {
        startSession(record);
        renderConversation();
        toggleHistory(false);
        showFeedback('已开启新对话。');
        input.value = '';
        input.focus();
      } else if (button.dataset.action === 'photo') {
        showFeedback('当前版本暂不支持上传或识别照片。');
      } else if (button.dataset.action === 'mic') {
        showFeedback('当前版本暂不支持语音输入，可以直接输入文字。');
        input.focus();
      } else if (button.dataset.session !== undefined && sessions[Number(button.dataset.session)]) {
        activeSession = sessions[Number(button.dataset.session)];
        renderConversation();
        toggleHistory(false);
        showFeedback('');
        historyButton.focus();
      } else if (button.dataset.reply) {
        sendMessage(button.dataset.reply);
      }
    });
    chat.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !history.hidden) {
        toggleHistory(false);
        historyButton.focus();
      }
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!input.value.trim()) return showFeedback('先写下你想说的话，再发送。');
      sendMessage(input.value);
      input.value = '';
    });
    renderConversation();
  }

  function mountDevice(container, navigate, back, backLabel) {
    const features = [
      ['posture', '姿态感知', '低头与前倾角度'],
      ['bell', '久坐提醒', '提醒起来活动肩颈'],
      ['sync', '数据同步', '趋势同步给小禾']
    ];
    container.innerHTML = [
      '<section class="qh-cd qh-cd-device" aria-labelledby="qh-device-title">',
      '<header class="qh-cd-device-header"><button type="button" class="qh-cd-circle" data-action="back" aria-label="' + escape(backLabel) + '">' + icon('back') + '</button>',
      '<span>连接监测设备</span><span aria-hidden="true"></span></header>',
      '<div class="qh-cd-device-intro"><p class="qh-cd-chip"><i></i> 可选步骤 · 让评估更完整</p>',
      '<h1 id="qh-device-title">连接颈部姿态<br>监测设备</h1>',
      '<p>连接颈部姿态监测设备后，可记录日常低头、前倾与活动角度，帮助你了解肩颈活动趋势。</p></div>',
      '<div class="qh-cd-device-card qh-cd-glass"><span class="qh-cd-device-status"><i></i> 尚未连接</span>',
      '<img class="qh-cd-device-art" src="./qinghe-neck-device.svg" alt="薄荷绿色的马蹄形小禾颈姿仪示意图">',
      '<div class="qh-cd-device-caption"><p><strong>小禾颈姿仪</strong> <span>N1</span></p><small>后颈轻贴佩戴</small></div></div>',
      '<div class="qh-cd-feature-list">' + features.map(([glyph, title, detail]) =>
        '<div class="qh-cd-feature qh-cd-glass"><strong>' + icon(glyph) + ' ' + title +
        '</strong><small>' + detail + '</small></div>').join('') + '</div>',
      '<p class="qh-cd-note qh-cd-device-note">' + icon('shield') + ' 姿态数据仅用于健康趋势参考，不替代医学诊断</p>',
      '<div class="qh-cd-device-footer">',
      '<p class="qh-cd-feedback" role="status" hidden></p>',
      '<button class="qh-cd-primary" type="button" data-action="connect">' + icon('bluetooth') + ' 连接并开启姿态监测 ' + icon('arrow') + '</button>',
      '<button class="qh-cd-skip" type="button" data-action="skip">暂不连接，继续咨询小禾 ' + icon('chevron') + '</button></div></section>'
    ].join('');
    const device = container.querySelector('.qh-cd-device');
    device.addEventListener('click', event => {
      const action = event.target.closest('button')?.dataset.action;
      if (action === 'back') {
        back ? back() : navigate('symptom-detail');
      } else if (action === 'skip') {
        navigate('chat');
      } else if (action === 'connect') {
        const status = device.querySelector('.qh-cd-feedback');
        status.textContent = '当前版本尚未接入颈姿仪，无法进行蓝牙配对。你可以跳过这一步继续咨询。';
        status.hidden = false;
        status.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  qinghe.mountChatDevice = function ({ container, screen, navigate, record = null, back, backLabel = '返回添加不适详情' }) {
    if (!container) return;
    if (screen === '03') mountChat(container, record);
    if (screen === '04') mountDevice(container, navigate, back, backLabel);
  };
  qinghe.resetChat = function () {
    activeSession = null;
    sessions = [];
  };
}());
