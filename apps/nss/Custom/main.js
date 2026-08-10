// --- APP STATE ---
let state = {
  fontFamily: 'M PLUS Rounded 1c',
  fontSize: 14,
  layoutDir: 'bottom-up',
  containerWidth: 360,
  avatarOutside: false, // 追加
  showTail: false, // 追加
  
  blockBgColor: '#1e293b',
  blockBgOpacity: 85,
  borderWidth: 1,
  borderStyle: 'solid',
  borderColor: '#334155',
  borderRadius: 12,
  padding: 10,
  marginBottom: 8,
  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3)',
  
  authorColor: '#93c5fd',
  authorWeight: 'bold',
  showIcon: true,
  iconSize: 28,
  iconRadius: 50,
  showBadge: true,
  
  textColor: '#f8fafc',
  lineHeight: 1.4,
  textShadowColor: '#000000',
  textStrokeType: 'drop',
  
  enableSuperchat: true,
  scColorMode: 'youtube', // 'youtube' or 'custom'
  scBgColor: '#e11d48',
  scTextColor: '#ffffff',
  memberBgColor: '#0f766e',
  
  animIn: 'slide-up',
  animOut: 'fade',
  displayDuration: 0 // 0 = permanent
};

let previewPlatform = 'youtube'; // 'youtube' or 'twitch'

// Helper: Hex Color to RGBA string
function hexToRgba(hex, alpha) {
  if (!hex) return 'transparent';
  const cleanHex = hex.replace('#', '');
  if (cleanHex.length !== 6) return hex;
  const r = parseInt(cleanHex.slice(0, 2), 16);
  const g = parseInt(cleanHex.slice(2, 4), 16);
  const b = parseInt(cleanHex.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// Helper: YouTube Official Superchat Tier Color Mapping
function getSuperchatTierColor(amount) {
  if (amount < 200) return { bg: '#1565c0', text: '#ffffff', headerBg: '#0d47a1', label: 'Tier 1' };
  if (amount < 500) return { bg: '#00b8d4', text: '#ffffff', headerBg: '#00838f', label: 'Tier 2' };
  if (amount < 1000) return { bg: '#00bfa5', text: '#ffffff', headerBg: '#00796b', label: 'Tier 3' };
  if (amount < 2000) return { bg: '#ffb300', text: '#ffffff', headerBg: '#ffa000', label: 'Tier 4' };
  if (amount < 5000) return { bg: '#e65100', text: '#ffffff', headerBg: '#bf360c', label: 'Tier 5' };
  if (amount < 10000) return { bg: '#c2185b', text: '#ffffff', headerBg: '#880e4f', label: 'Tier 6' };
  return { bg: '#d32f2f', text: '#ffffff', headerBg: '#b71c1c', label: 'Tier 7' };
}

// Toast Notification System
function showToast(message) {
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toastMsg');
  toastMsg.textContent = message;
  toast.classList.remove('translate-y-10', 'opacity-0');
  
  // Auto hide
  setTimeout(() => {
    toast.classList.add('translate-y-10', 'opacity-0');
  }, 3000);
}

// Dummy Chat Sample Generator Data
const dummyNames = ['猫宮みけ', 'Vstreamer_Fan', 'たなか太郎', 'さくらもち🌸', 'Kuro_Gaming', 'アルパカ先輩'];
const dummyBadges = ['https://cdn-icons-png.flaticon.com/512/616/616408.png', 'https://cdn-icons-png.flaticon.com/512/1828/1828884.png'];
const dummyAvatars = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop'
];
const dummyTexts = [
  'こんにちは！配信楽しみにしてました！✨',
  '草ｗｗｗｗｗそれはうけろ',
  'Neura Stream Switcher 最強すぎる件！神ツール！',
  '8888888888888888888',
  'ナイスゲーム！！👏✨',
  'なるほどね～そういう仕様か！わかりやすい！'
];

// --- DOM ELEMENT REFERENCES ---
let elements = {};

window.onload = function() {
  lucide.createIcons();
  bindDomElements();
  attachEventListeners();
  syncStateToUi();
  applyStyleToPreview();

  // Seed initial dummy comments
  addDummyChat('normal', '配信楽しみに待ってました！✨', '猫宮みけ');
  addDummyChat('member', 'メンバーシップ1ヶ月目！よろしくね！', 'さくらもち🌸');
  addDummyChat('superchat', 'SSのカスタムチャット神ツール！応援スパチャ！', 'Vstreamer_Fan', 5000);
};

function bindDomElements() {
  const ids = [
    'btnToggleTheme', // ← 追加: テーマトグルボタン
    'presetSelect', 'btnImportJson', 'jsonFileInput', 'btnExportJson', 'btnExportHtml',
    'cfgFontFamily', 'cfgFontSize', 'valFontSize', 'cfgContainerWidth', 'valContainerWidth',
    'cfgAvatarOutside', 'cfgShowTail', // 追加
    'cfgAnimIn', 'cfgAnimOut', 'cfgDisplayDuration', 'valDisplayDuration',
    'cfgBlockBgColor', 'cfgBlockBgColorHex', 'cfgBlockBgOpacity', 'valBlockBgOpacity',
    'cfgBorderWidth', 'cfgBorderStyle', 'cfgBorderColor', 'cfgBorderColorHex',
    'cfgBorderRadius', 'valBorderRadius', 'cfgPadding', 'valPadding', 'cfgMarginBottom', 'valMarginBottom', 'cfgBoxShadow',
    'cfgAuthorColor', 'cfgAuthorColorHex', 'cfgAuthorWeight', 'cfgShowIcon', 'iconSubConfig', 'cfgIconSize', 'valIconSize',
    'cfgIconRadius', 'valIconRadius', 'cfgShowBadge', 'cfgTextColor', 'cfgTextColorHex', 'cfgLineHeight',
    'cfgTextShadowColor', 'cfgTextShadowColorHex', 'cfgTextStrokeType',
    'cfgEnableSuperchat', 'superchatSubConfig', 'scCustomColorGroup', 'cfgScBgColor', 'cfgScTextColor', 'cfgMemberBgColor', 'cfgMemberBgColorHex',
    'codePreviewArea', 'btnCopyCode', 'previewCanvas', 'gameBgMock', 'previewChatWrapper', 'previewChatContainer',
    'btnSendNormal', 'btnSendMember', 'btnSendSuperchat', 'chkAutoStream', 'btnClearChat',
    'testSendYoutube', 'testSendTwitch', 'btnSendTwitchNormal', 'btnSendTwitchEmote', 'btnSendTwitchSub'
  ];
  ids.forEach(id => {
    elements[id] = document.getElementById(id);
  });
}

function attachEventListeners() {
  if (elements.btnToggleTheme) {
    elements.btnToggleTheme.addEventListener('click', () => {
      const htmlEl = document.documentElement;
      htmlEl.classList.toggle('dark');
      const isDark = htmlEl.classList.contains('dark');
      localStorage.theme = isDark ? 'dark' : 'light';
      showToast(isDark ? 'ダークモードに切り替えました' : 'ライトモードに切り替えました');
    });
  }

  // Tab Navigation (新しいUIのクラスに書き換え)
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.tab-btn').forEach(b => {
        b.className = 'tab-btn flex-1 whitespace-nowrap px-2 py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 bg-[var(--bg-color)] text-[var(--text-sub)] hover:bg-[var(--border-color)] hover:text-[var(--text-main)] border border-transparent';
        b.style.boxShadow = 'none';
      });
      document.querySelectorAll('.tab-content').forEach(c => {
        c.classList.add('hidden');
        c.classList.remove('block');
      });

      const target = e.currentTarget;
      target.className = 'tab-btn active flex-1 whitespace-nowrap px-2 py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 bg-[var(--accent-color)] text-white';
      target.style.boxShadow = '0 4px 15px var(--accent-glow)';

      const content = document.getElementById(target.dataset.tab);
      content.classList.remove('hidden');
      content.classList.add('block');

      if (target.dataset.tab === 'tab-code') {
        generateExportHtmlCode();
      }
    });
  });

  // Platform Selector
  document.querySelectorAll('.btn-preview-platform').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.btn-preview-platform').forEach(b => {
        b.className = 'btn-preview-platform px-2 py-0.5 rounded text-[10px] font-bold transition-colors text-[var(--text-sub)] hover:text-[var(--text-main)]';
      });
      const target = e.currentTarget;
      previewPlatform = target.dataset.platform;
      
      if (previewPlatform === 'youtube') {
        target.className = 'btn-preview-platform px-2 py-0.5 rounded text-[10px] font-bold transition-colors bg-[var(--card-bg)] text-rose-500 shadow-sm border border-[var(--border-color)]';
        elements.testSendYoutube.classList.remove('hidden');
        elements.testSendTwitch.classList.add('hidden');
      } else {
        target.className = 'btn-preview-platform px-2 py-0.5 rounded text-[10px] font-bold transition-colors bg-[var(--card-bg)] text-purple-400 shadow-sm border border-[var(--border-color)]';
        elements.testSendYoutube.classList.add('hidden');
        elements.testSendTwitch.classList.remove('hidden');
      }
      elements.previewChatContainer.innerHTML = '';
      showToast(`${previewPlatform.toUpperCase()} のプレビューに切り替えました`);
      applyStyleToPreview();
    });
  });

  // Background Selector (新しいUIのクラスに書き換え)
  document.querySelectorAll('.btn-preview-bg').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.btn-preview-bg').forEach(b => {
        b.classList.remove('active', 'bg-[var(--border-color)]');
      });
      const target = e.currentTarget;
      target.classList.add('active', 'bg-[var(--border-color)]');

      const bgType = target.dataset.bg;
      elements.previewCanvas.className = 'flex-1 relative flex justify-center p-8 overflow-hidden transition-all duration-300 ';
      elements.gameBgMock.classList.add('opacity-0');

      // 背景色の設定も CSS変数を活用
      if (bgType === 'checkerboard') {
        elements.previewCanvas.classList.add('bg-checkerboard');
      } else if (bgType === 'dark') {
        elements.previewCanvas.style.backgroundColor = '#0a0a0a';
      } else if (bgType === 'light') {
        elements.previewCanvas.style.backgroundColor = '#f3f4f6';
      } else if (bgType === 'game') {
        elements.previewCanvas.style.backgroundColor = '#111827';
        elements.gameBgMock.classList.remove('opacity-0');
      }
    });
  });

  // Preset Selector
  elements.presetSelect.addEventListener('change', (e) => {
    const val = e.target.value;
    if (presets[val]) {
      Object.assign(state, presets[val]);
      syncStateToUi();
      applyStyleToPreview();
      showToast(`プリセット「${e.target.options[e.target.selectedIndex].text}」を適用しました`);
    }
  });

  // Simple Control Binds
  elements.cfgFontFamily.addEventListener('change', e => { state.fontFamily = e.target.value; applyStyleToPreview(); });
  elements.cfgFontSize.addEventListener('input', e => { state.fontSize = parseInt(e.target.value); elements.valFontSize.textContent = `${state.fontSize}px`; applyStyleToPreview(); });
  
  document.querySelectorAll('input[name="cfgLayoutDir"]').forEach(radio => {
    radio.addEventListener('change', e => { if(e.target.checked) { state.layoutDir = e.target.value; applyStyleToPreview(); } });
  });

  elements.cfgContainerWidth.addEventListener('input', e => { state.containerWidth = parseInt(e.target.value); elements.valContainerWidth.textContent = `${state.containerWidth}px`; applyStyleToPreview(); });
  
  elements.cfgAvatarOutside.addEventListener('change', e => { state.avatarOutside = e.target.checked; applyStyleToPreview(); });
  elements.cfgShowTail.addEventListener('change', e => { state.showTail = e.target.checked; applyStyleToPreview(); });
  
  elements.cfgBlockBgColor.addEventListener('input', e => { state.blockBgColor = e.target.value; elements.cfgBlockBgColorHex.value = e.target.value; applyStyleToPreview(); });
  elements.cfgBlockBgColorHex.addEventListener('change', e => { state.blockBgColor = e.target.value; elements.cfgBlockBgColor.value = e.target.value; applyStyleToPreview(); });
  elements.cfgBlockBgOpacity.addEventListener('input', e => { state.blockBgOpacity = parseInt(e.target.value); elements.valBlockBgOpacity.textContent = `${state.blockBgOpacity}%`; applyStyleToPreview(); });

  elements.cfgBorderWidth.addEventListener('input', e => { state.borderWidth = parseInt(e.target.value) || 0; applyStyleToPreview(); });
  elements.cfgBorderStyle.addEventListener('change', e => { state.borderStyle = e.target.value; applyStyleToPreview(); });
  elements.cfgBorderColor.addEventListener('input', e => { state.borderColor = e.target.value; elements.cfgBorderColorHex.value = e.target.value; applyStyleToPreview(); });

  elements.cfgBorderRadius.addEventListener('input', e => { state.borderRadius = parseInt(e.target.value); elements.valBorderRadius.textContent = `${state.borderRadius}px`; applyStyleToPreview(); });
  elements.cfgPadding.addEventListener('input', e => { state.padding = parseInt(e.target.value); elements.valPadding.textContent = `${state.padding}px`; applyStyleToPreview(); });
  elements.cfgMarginBottom.addEventListener('input', e => { state.marginBottom = parseInt(e.target.value); elements.valMarginBottom.textContent = `${state.marginBottom}px`; applyStyleToPreview(); });
  elements.cfgBoxShadow.addEventListener('change', e => { state.boxShadow = e.target.value; applyStyleToPreview(); });

  elements.cfgAuthorColor.addEventListener('input', e => { state.authorColor = e.target.value; elements.cfgAuthorColorHex.value = e.target.value; applyStyleToPreview(); });
  elements.cfgAuthorWeight.addEventListener('change', e => { state.authorWeight = e.target.value; applyStyleToPreview(); });
  elements.cfgShowIcon.addEventListener('change', e => { state.showIcon = e.target.checked; elements.iconSubConfig.classList.toggle('hidden', !state.showIcon); applyStyleToPreview(); });
  elements.cfgIconSize.addEventListener('input', e => { state.iconSize = parseInt(e.target.value); elements.valIconSize.textContent = `${state.iconSize}px`; applyStyleToPreview(); });
  elements.cfgIconRadius.addEventListener('input', e => { state.iconRadius = parseInt(e.target.value); elements.valIconRadius.textContent = `${state.iconRadius}%`; applyStyleToPreview(); });
  elements.cfgShowBadge.addEventListener('change', e => { state.showBadge = e.target.checked; applyStyleToPreview(); });

  elements.cfgTextColor.addEventListener('input', e => { state.textColor = e.target.value; elements.cfgTextColorHex.value = e.target.value; applyStyleToPreview(); });
  elements.cfgLineHeight.addEventListener('input', e => { state.lineHeight = parseFloat(e.target.value) || 1.4; applyStyleToPreview(); });
  elements.cfgTextShadowColor.addEventListener('input', e => { state.textShadowColor = e.target.value; elements.cfgTextShadowColorHex.value = e.target.value; applyStyleToPreview(); });
  elements.cfgTextStrokeType.addEventListener('change', e => { state.textStrokeType = e.target.value; applyStyleToPreview(); });

  elements.cfgEnableSuperchat.addEventListener('change', e => { state.enableSuperchat = e.target.checked; elements.superchatSubConfig.classList.toggle('hidden', !state.enableSuperchat); applyStyleToPreview(); });
  document.querySelectorAll('input[name="cfgScColorMode"]').forEach(radio => {
    radio.addEventListener('change', e => { state.scColorMode = e.target.value; elements.scCustomColorGroup.classList.toggle('hidden', state.scColorMode !== 'custom'); applyStyleToPreview(); });
  });
  elements.cfgScBgColor.addEventListener('input', e => { state.scBgColor = e.target.value; applyStyleToPreview(); });
  elements.cfgScTextColor.addEventListener('input', e => { state.scTextColor = e.target.value; applyStyleToPreview(); });
  elements.cfgMemberBgColor.addEventListener('input', e => { state.memberBgColor = e.target.value; elements.cfgMemberBgColorHex.value = e.target.value; applyStyleToPreview(); });

  elements.cfgAnimIn.addEventListener('change', e => { state.animIn = e.target.value; applyStyleToPreview(); });
  elements.cfgAnimOut.addEventListener('change', e => { state.animOut = e.target.value; applyStyleToPreview(); });
  elements.cfgDisplayDuration.addEventListener('input', e => { state.displayDuration = parseInt(e.target.value); elements.valDisplayDuration.textContent = state.displayDuration === 0 ? '0 秒 (永続表示)' : `${state.displayDuration} 秒`; });

  // Dummy Send Buttons
  elements.btnSendNormal.addEventListener('click', () => { addDummyChat('normal', dummyTexts[Math.floor(Math.random() * dummyTexts.length)], dummyNames[Math.floor(Math.random() * dummyNames.length)]); });
  elements.btnSendMember.addEventListener('click', () => { addDummyChat('member', '新規メンバー登録！ようこそ！', dummyNames[Math.floor(Math.random() * dummyNames.length)]); });
  elements.btnSendSuperchat.addEventListener('click', () => {
    const amounts = [100, 300, 500, 1500, 3000, 6000, 12000];
    const amount = amounts[Math.floor(Math.random() * amounts.length)];
    addDummyChat('superchat', '楽しい配信をありがとうございます！', dummyNames[Math.floor(Math.random() * dummyNames.length)], amount);
  });

  elements.btnSendTwitchNormal.addEventListener('click', () => { addDummyChat('normal', 'Twitchからこんにちは！', dummyNames[Math.floor(Math.random() * dummyNames.length)]); });
  elements.btnSendTwitchEmote.addEventListener('click', () => { 
    const emoteHtml = `草 <img src="https://static-cdn.jtvnw.net/emoticons/v2/25/default/dark/1.0" class="twitch-emote" alt="Kappa"> いいね！ <img src="https://static-cdn.jtvnw.net/emoticons/v2/81274/default/dark/1.0" class="twitch-emote" alt="LUL">`;
    addDummyChat('normal', emoteHtml, dummyNames[Math.floor(Math.random() * dummyNames.length)]); 
  });
  elements.btnSendTwitchSub.addEventListener('click', () => { addDummyChat('member', 'Tier 1 サブスクライブしました！', dummyNames[Math.floor(Math.random() * dummyNames.length)]); });

  // Auto Streamer
  let autoStreamTimer = null;
  elements.chkAutoStream.addEventListener('change', (e) => {
    if (e.target.checked) {
      autoStreamTimer = setInterval(() => {
        const r = Math.random();
        let type = 'normal';
        let amount = 0;
        let text = dummyTexts[Math.floor(Math.random() * dummyTexts.length)];
        
        if (previewPlatform === 'youtube') {
          if (r > 0.8) type = 'superchat';
          else if (r > 0.7) type = 'member';
          const amounts = [200, 500, 2000, 5000, 10000];
          if (type === 'superchat') amount = amounts[Math.floor(Math.random() * amounts.length)];
        } else {
          if (r > 0.8) {
            text = `LUL <img src="https://static-cdn.jtvnw.net/emoticons/v2/81274/default/dark/1.0" class="twitch-emote" alt="LUL">`;
          } else if (r > 0.7) type = 'member';
        }
        
        addDummyChat(type, text, dummyNames[Math.floor(Math.random() * dummyNames.length)], amount);
      }, 2000);
      showToast('自動流し込みを開始しました');
    } else {
      clearInterval(autoStreamTimer);
      showToast('自動流し込みを停止しました');
    }
  });

  elements.btnClearChat.addEventListener('click', () => { elements.previewChatContainer.innerHTML = ''; });

  // Export / Copy Actions
  elements.btnCopyCode.addEventListener('click', () => {
    const code = generateExportHtmlCode();
    navigator.clipboard.writeText(code).then(() => { showToast('コードをクリップボードにコピーしました！'); });
  });

  elements.btnExportHtml.addEventListener('click', () => {
    const code = generateExportHtmlCode();
    const blob = new Blob([code], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nss_custom_chat.html';
    a.click();
    URL.revokeObjectURL(url);
    showToast('HTMLテンプレートを保存しました！');
  });

  elements.btnExportJson.addEventListener('click', () => {
    const jsonStr = JSON.stringify(state, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nss_chat_style_config.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('設定JSONを保存しました');
  });

  elements.btnImportJson.addEventListener('click', () => elements.jsonFileInput.click());
  elements.jsonFileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        Object.assign(state, JSON.parse(evt.target.result));
        syncStateToUi();
        applyStyleToPreview();
        showToast('設定JSONを読み込みました');
      } catch(err) {
        alert('有効なJSONファイルではありません。');
      }
    };
    reader.readAsText(file);
  });
}

function syncStateToUi() {
  elements.cfgFontFamily.value = state.fontFamily;
  elements.cfgFontSize.value = state.fontSize;
  elements.valFontSize.textContent = `${state.fontSize}px`;
  const radioDir = document.querySelector(`input[name="cfgLayoutDir"][value="${state.layoutDir}"]`);
  if (radioDir) radioDir.checked = true;
  elements.cfgContainerWidth.value = state.containerWidth;
  elements.valContainerWidth.textContent = `${state.containerWidth}px`;
  
  elements.cfgAvatarOutside.checked = state.avatarOutside;
  elements.cfgShowTail.checked = state.showTail;

  elements.cfgBlockBgColor.value = state.blockBgColor;
  elements.cfgBlockBgColorHex.value = state.blockBgColor;
  elements.cfgBlockBgOpacity.value = state.blockBgOpacity;
  elements.valBlockBgOpacity.textContent = `${state.blockBgOpacity}%`;
  elements.cfgBorderWidth.value = state.borderWidth;
  elements.cfgBorderStyle.value = state.borderStyle;
  elements.cfgBorderColor.value = state.borderColor;
  elements.cfgBorderColorHex.value = state.borderColor;
  elements.cfgBorderRadius.value = state.borderRadius;
  elements.valBorderRadius.textContent = `${state.borderRadius}px`;
  elements.cfgPadding.value = state.padding;
  elements.valPadding.textContent = `${state.padding}px`;
  elements.cfgMarginBottom.value = state.marginBottom;
  elements.valMarginBottom.textContent = `${state.marginBottom}px`;
  elements.cfgBoxShadow.value = state.boxShadow;

  elements.cfgAuthorColor.value = state.authorColor;
  elements.cfgAuthorColorHex.value = state.authorColor;
  elements.cfgAuthorWeight.value = state.authorWeight;
  elements.cfgShowIcon.checked = state.showIcon;
  elements.iconSubConfig.classList.toggle('hidden', !state.showIcon);
  elements.cfgIconSize.value = state.iconSize;
  elements.valIconSize.textContent = `${state.iconSize}px`;
  elements.cfgIconRadius.value = state.iconRadius;
  elements.valIconRadius.textContent = `${state.iconRadius}%`;
  elements.cfgShowBadge.checked = state.showBadge;

  elements.cfgTextColor.value = state.textColor;
  elements.cfgTextColorHex.value = state.textColor;
  elements.cfgLineHeight.value = state.lineHeight;
  elements.cfgTextShadowColor.value = state.textShadowColor;
  elements.cfgTextShadowColorHex.value = state.textShadowColor;
  elements.cfgTextStrokeType.value = state.textStrokeType;

  elements.cfgEnableSuperchat.checked = state.enableSuperchat;
  elements.superchatSubConfig.classList.toggle('hidden', !state.enableSuperchat);
  elements.cfgScBgColor.value = state.scBgColor;
  elements.cfgScTextColor.value = state.scTextColor;
  elements.cfgMemberBgColor.value = state.memberBgColor;
  elements.cfgMemberBgColorHex.value = state.memberBgColor;

  elements.cfgAnimIn.value = state.animIn;
  elements.cfgAnimOut.value = state.animOut;
  elements.cfgDisplayDuration.value = state.displayDuration;
  elements.valDisplayDuration.textContent = state.displayDuration === 0 ? '0 秒 (永続表示)' : `${state.displayDuration} 秒`;
}

function applyStyleToPreview() {
  let tailStyleEl = document.getElementById('dynamic-tail-style');
  if (!tailStyleEl) {
    tailStyleEl = document.createElement('style');
    tailStyleEl.id = 'dynamic-tail-style';
    document.head.appendChild(tailStyleEl);
  }

  elements.previewChatWrapper.style.width = `${state.containerWidth}px`;
  if (state.layoutDir === 'bottom-up') {
    elements.previewChatWrapper.className = "w-full h-full flex flex-col justify-end relative z-10 transition-all";
    elements.previewChatContainer.style.flexDirection = 'column';
  } else {
    elements.previewChatWrapper.className = "w-full h-full flex flex-col justify-start relative z-10 transition-all";
    elements.previewChatContainer.style.flexDirection = 'column-reverse';
  }

  const blockBgRgba = hexToRgba(state.blockBgColor, state.blockBgOpacity / 100);

  const tailCss = (state.showTail && state.avatarOutside) ? `
    .chat-bubble.has-tail {
      position: relative;
      overflow: visible !important;
    }
    .chat-bubble.has-tail::before {
      content: ""; position: absolute;
      top: 16px; left: -14px;
      border: 7px solid transparent;
      border-right-color: ${state.borderWidth > 0 ? state.borderColor : 'transparent'};
    }
    .chat-bubble.has-tail::after {
      content: ""; position: absolute;
      top: 16px; left: -14px;
      border: 7px solid transparent;
      border-right-color: var(--tail-bg, ${blockBgRgba});
      margin-left: ${state.borderWidth}px;
    }
  ` : '';
  tailStyleEl.textContent = tailCss;

  let textShadowRule = 'none';
  if (state.textStrokeType === 'drop') {
    textShadowRule = `0 1px 3px ${state.textShadowColor}`;
  } else if (state.textStrokeType === 'outline') {
    textShadowRule = `-1px -1px 0 ${state.textShadowColor}, 1px -1px 0 ${state.textShadowColor}, -1px 1px 0 ${state.textShadowColor}, 1px 1px 0 ${state.textShadowColor}`;
  } else if (state.textStrokeType === 'thick-outline') {
    textShadowRule = `-2px -2px 0 ${state.textShadowColor}, 2px -2px 0 ${state.textShadowColor}, -2px 2px 0 ${state.textShadowColor}, 2px 2px 0 ${state.textShadowColor}`;
  }

  const items = elements.previewChatContainer.querySelectorAll('.chat-item');
      items.forEach(item => {
        item.style.fontFamily = `"${state.fontFamily}", sans-serif`;
        item.style.fontSize = `${state.fontSize}px`;
        item.style.lineHeight = state.lineHeight;
        item.style.marginBottom = `${state.marginBottom}px`;

        const bubbleEl = item.querySelector('.chat-bubble');
        
        // モードに応じてスタイルの適用先（Target）とリセット先（Reset）を振り分ける
        const targetBgEl = state.avatarOutside ? bubbleEl : item;
        const resetBgEl = state.avatarOutside ? item : bubbleEl;

        // リセット
        if (resetBgEl) {
          resetBgEl.style.backgroundColor = 'transparent';
          resetBgEl.style.border = 'none';
          resetBgEl.style.boxShadow = 'none';
          resetBgEl.style.padding = '0';
          resetBgEl.style.borderRadius = '0';
        }

        // ベーススタイルの適用
        if (targetBgEl) {
          targetBgEl.style.backgroundColor = blockBgRgba;
          targetBgEl.style.border = `${state.borderWidth}px ${state.borderStyle} ${state.borderColor}`;
          targetBgEl.style.borderRadius = `${state.borderRadius}px`;
          targetBgEl.style.padding = `${state.padding}px`;
          targetBgEl.style.boxShadow = state.boxShadow;
          targetBgEl.style.color = state.textColor;
          
          if (bubbleEl) {
            bubbleEl.classList.toggle('has-tail', state.showTail && state.avatarOutside);
            bubbleEl.style.setProperty('--tail-bg', blockBgRgba);
          }
        }

        const isSuper = item.classList.contains('chat-superchat');
        const isMember = item.classList.contains('chat-member');
        const highlightSuper = isSuper && state.enableSuperchat;
        const highlightMember = isMember && state.enableSuperchat;

        const scHeader = item.querySelector('.sc-header');
        const scAmount = item.querySelector('.sc-amount');
        const authorSc = item.querySelector('.chat-author-sc');
        const textEl = item.querySelector('.chat-message');
        const authorEl = item.querySelector('.chat-author');

        if (scHeader) {
          scHeader.style.margin = `-${state.padding}px -${state.padding}px 8px -${state.padding}px`;
          scHeader.style.padding = '6px 10px';
          scHeader.style.borderRadius = `${state.borderRadius}px ${state.borderRadius}px 0 0`;
          scHeader.style.backgroundColor = 'transparent';
        }
        if (scAmount) {
          scAmount.style.backgroundColor = 'rgba(0,0,0,0.2)';
          scAmount.style.color = state.textColor;
        }
        if (authorSc) authorSc.style.color = state.authorColor;
        if (authorEl && !highlightSuper) {
          authorEl.style.color = state.authorColor;
          authorEl.style.fontWeight = state.authorWeight;
        }

        // 特殊背景（スパチャ・メンバー）の適用
        if (targetBgEl) {
          if (highlightMember) {
            targetBgEl.style.backgroundColor = state.memberBgColor;
            targetBgEl.style.color = '#ffffff';
            targetBgEl.style.border = 'none';
            if (bubbleEl) bubbleEl.style.setProperty('--tail-bg', state.memberBgColor);
            if (textEl) textEl.style.color = '#ffffff';
          } else if (highlightSuper) {
            targetBgEl.style.border = 'none';
            if (state.scColorMode === 'custom') {
              targetBgEl.style.backgroundColor = state.scBgColor;
              targetBgEl.style.color = state.scTextColor;
              if (bubbleEl) bubbleEl.style.setProperty('--tail-bg', state.scBgColor);
              if (scHeader) scHeader.style.backgroundColor = 'rgba(0,0,0,0.2)';
              if (scAmount) scAmount.style.color = state.scTextColor;
              if (authorSc) authorSc.style.color = state.scTextColor;
              if (textEl) textEl.style.color = state.scTextColor;
            } else {
              const amount = parseInt(item.dataset.amount || '1000');
              const tier = getSuperchatTierColor(amount);
              targetBgEl.style.backgroundColor = tier.bg;
              targetBgEl.style.color = tier.text;
              if (bubbleEl) bubbleEl.style.setProperty('--tail-bg', tier.bg);
              if (scHeader) scHeader.style.backgroundColor = tier.headerBg;
              const headerTextColor = tier.text === '#000000' ? '#000000' : '#ffffff';
              if (scAmount) scAmount.style.color = headerTextColor;
              if (authorSc) authorSc.style.color = headerTextColor;
              if (textEl) textEl.style.color = tier.text;
            }
          }
        }
        
        if (textEl && !highlightMember && !highlightSuper) {
          textEl.style.color = state.textColor;
        }
        if (textEl) textEl.style.textShadow = state.textStrokeType === 'none' ? 'none' : textShadowRule;

    const avatarEl = item.querySelector('.chat-avatar');
    if (avatarEl) {
      avatarEl.style.display = state.showIcon ? 'block' : 'none';
      avatarEl.style.width = `${state.iconSize}px`;
      avatarEl.style.height = `${state.iconSize}px`;
      avatarEl.style.borderRadius = `${state.iconRadius}%`;
    }
    const badgeEl = item.querySelector('.chat-badge');
    if (badgeEl) badgeEl.style.display = state.showBadge ? 'inline-block' : 'none';
  });
}

function addDummyChat(type = 'normal', text = '', authorName = 'ゲスト', amount = 0) {
  const item = document.createElement('div');
  item.className = `chat-item anim-${state.animIn} transition-all overflow-hidden flex items-start gap-2.5`;
  
  if (type === 'superchat') {
    item.classList.add('chat-superchat');
    item.dataset.amount = amount;
  }
  if (type === 'member') item.classList.add('chat-member');

  const avatarUrl = previewPlatform === 'youtube' ? dummyAvatars[Math.floor(Math.random() * dummyAvatars.length)] : '';
  const badgeUrl = dummyBadges[Math.floor(Math.random() * dummyBadges.length)];
  
  // Twitch 用のランダムなネームカラー
  const twitchColors = ['#FF4500', '#00FF7F', '#1E90FF', '#FFD700', '#9A32CD', '#00CED1', '#FF1493', '#32CD32'];
  const tColor = twitchColors[Math.floor(Math.random() * twitchColors.length)];
  const nameStyle = previewPlatform === 'twitch' ? `style="color: ${tColor} !important;"` : '';

  let headerContent = '';
  if (type === 'superchat' && previewPlatform === 'youtube') {
    headerContent = `
    <div class="sc-header flex items-center justify-between transition-colors">
      <div class="flex items-center gap-1">
        <span class="chat-author-sc font-bold truncate">${authorName}</span>
      </div>
      <span class="sc-amount font-mono px-2 py-0.5 rounded text-[11px] font-bold">¥${amount.toLocaleString()}</span>
    </div>`;
  } else if (type === 'member') {
    headerContent = `<div class="font-bold text-xs flex items-center gap-1 text-emerald-200 mb-0.5">
      <i data-lucide="star" class="w-3.5 h-3.5 fill-emerald-400 text-emerald-400"></i> ${previewPlatform === 'twitch' ? '新規サブスクライブ' : '新しいメンバー'}
    </div>`;
  }

  const avatarDisplay = (state.showIcon && avatarUrl) ? 'block' : 'none';

  item.innerHTML = `
        <img src="${avatarUrl}" class="chat-avatar shrink-0 object-cover" style="display: ${avatarDisplay}; width: ${state.iconSize}px; height: ${state.iconSize}px; border-radius: ${state.iconRadius}%;">
        <div class="chat-bubble flex-1 min-w-0">
          ${headerContent}
          ${(type !== 'superchat' || previewPlatform === 'twitch') ? `
          <div class="flex items-center gap-1 mb-0.5">
            <span class="chat-author truncate" ${nameStyle}>${authorName}</span>
            <img src="${badgeUrl}" class="chat-badge w-3.5 h-3.5" style="display: ${state.showBadge ? 'inline-block' : 'none'};">
          </div>` : ''}
          <div class="chat-message break-words leading-relaxed">${text}</div>
        </div>
      `;

  elements.previewChatContainer.appendChild(item);
  lucide.createIcons();

  applyStyleToPreview();

  while (elements.previewChatContainer.children.length > 30) {
    elements.previewChatContainer.removeChild(elements.previewChatContainer.firstChild);
  }

  if (state.displayDuration > 0) {
    setTimeout(() => {
      item.style.opacity = '0';
      item.style.transform = 'translateY(-10px)';
      setTimeout(() => item.remove(), 300);
    }, state.displayDuration * 1000);
  }
}

function generateExportHtmlCode() {
  const blockBgRgba = hexToRgba(state.blockBgColor, state.blockBgOpacity / 100);
  let textShadowCss = 'none';
  if (state.textStrokeType === 'drop') {
    textShadowCss = `0 1px 3px ${state.textShadowColor}`;
  } else if (state.textStrokeType === 'outline') {
    textShadowCss = `-1px -1px 0 ${state.textShadowColor}, 1px -1px 0 ${state.textShadowColor}, -1px 1px 0 ${state.textShadowColor}, 1px 1px 0 ${state.textShadowColor}`;
  } else if (state.textStrokeType === 'thick-outline') {
    textShadowCss = `-2px -2px 0 ${state.textShadowColor}, 2px -2px 0 ${state.textShadowColor}, -2px 2px 0 ${state.textShadowColor}, 2px 2px 0 ${state.textShadowColor}`;
  }

  let animInKeyframes = '';
  if (state.animIn === 'slide-up') {
    animInKeyframes = 'from { opacity: 0; transform: translateY(15px); } to { opacity: 1; transform: translateY(0); }';
  } else if (state.animIn === 'slide-left') {
    animInKeyframes = 'from { opacity: 0; transform: translateX(-30px); } to { opacity: 1; transform: translateX(0); }';
  } else if (state.animIn === 'pop') {
    animInKeyframes = 'from { opacity: 0; transform: scale(0.8); } to { opacity: 1; transform: scale(1); }';
  } else if (state.animIn === 'fade') {
    animInKeyframes = 'from { opacity: 0; } to { opacity: 1; }';
  } else {
    animInKeyframes = 'from { opacity: 1; } to { opacity: 1; }';
  }

  let fontUrl = '';
  if (state.fontFamily !== 'sans-serif') {
    const weightMap = {
      'M PLUS Rounded 1c': ':wght@400;700',
      'Noto Sans JP': ':wght@400;700;900',
      'Zen Maru Gothic': ':wght@400;500;700',
      'Kaisei Tokumin': ':wght@400;700',
      'Kiwi Maru': ':wght@400;500',
      'Noto Serif JP': ':wght@400;700;900',
      'Orbitron': ':wght@400;700'
    };
    // マップにないポップ系・ネタ系フォントは基本的に 400 のみ（ウェイト指定なし）でリクエストする
    const weights = weightMap[state.fontFamily] || '';
    fontUrl = `\n  <link href="https://fonts.googleapis.com/css2?family=${state.fontFamily.replace(/ /g, '+')}${weights}&display=swap" rel="stylesheet">`;
  }

  const html = `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <title>Stream Switcher Custom Chat Overlay</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>${fontUrl}
  <style>
    /* Reset & Base */
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: transparent;
      margin: 0;
      overflow: hidden;
      font-family: "${state.fontFamily}", sans-serif;
      font-size: ${state.fontSize}px;
      line-height: ${state.lineHeight};
      color: ${state.textColor};
    }
    #chat-wrapper {
      width: ${state.containerWidth}px;
      height: 100vh;
      display: flex;
      flex-direction: column;
      justify-content: ${state.layoutDir === 'bottom-up' ? 'flex-end' : 'flex-start'};
      padding: 10px;
    }
    #chat-container {
      display: flex;
      flex-direction: ${state.layoutDir === 'bottom-up' ? 'column' : 'column-reverse'};
      gap: ${state.marginBottom}px;
      width: 100%;
    }
    .chat-block {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      animation: animIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      ${!state.avatarOutside ? `
      background-color: ${blockBgRgba};
      border: ${state.borderWidth}px ${state.borderStyle} ${state.borderColor};
      border-radius: ${state.borderRadius}px;
      padding: ${state.padding}px;
      box-shadow: ${state.boxShadow};
      overflow: hidden;
      ` : ''}
    }
    .chat-body {
      flex: 1;
      min-width: 0;
      ${state.avatarOutside ? `
      background-color: ${blockBgRgba};
      border: ${state.borderWidth}px ${state.borderStyle} ${state.borderColor};
      border-radius: ${state.borderRadius}px;
      padding: ${state.padding}px;
      box-shadow: ${state.boxShadow};
      overflow: hidden;
      ` : ''}
    }
    ${(state.showTail && state.avatarOutside) ? `
    .chat-bubble { position: relative; overflow: visible !important; }
    .chat-bubble::before {
      content: ""; position: absolute; top: 16px; left: -14px;
      border: 7px solid transparent; border-right-color: ${state.borderWidth > 0 ? state.borderColor : 'transparent'};
    }
    .chat-bubble::after {
      content: ""; position: absolute; top: 16px; left: -14px;
      border: 7px solid transparent; border-right-color: var(--tail-bg, ${blockBgRgba});
      margin-left: ${state.borderWidth}px;
    }
    ` : ''}
    .chat-block.member ${state.avatarOutside ? '.chat-body' : ''} {
      background-color: ${state.memberBgColor};
      color: #ffffff;
      border: none;
    }
    .chat-block.twitch {
      border-left: 3px solid #c084fc;
    }
    .chat-block.youtube {
      border-left: 3px solid #f43f5e;
    }
    .twitch-emote {
      display: inline-block;
      vertical-align: middle;
      max-height: 28px;
      margin: -2px 2px;
    }
    .chat-block.moderator .chat-author {
      text-decoration: underline;
      text-underline-offset: 3px;
    }
    .sc-header {
      font-weight: bold;
      font-size: 0.85em;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 6px 10px;
      margin: -${state.padding}px -${state.padding}px 8px -${state.padding}px;
      border-top-left-radius: ${state.borderRadius}px;
      border-top-right-radius: ${state.borderRadius}px;
      background-color: transparent;
    }
    .sc-amount {
      font-family: monospace;
      background: rgba(0,0,0,0.2);
      padding: 2px 6px;
      border-radius: 4px;
    }
    ${state.enableSuperchat ? `
    .chat-block.superchat ${state.avatarOutside ? '.chat-body' : ''} { border: none; }
    ${state.scColorMode === 'custom' ? `
    .chat-block.superchat ${state.avatarOutside ? '.chat-body' : ''} { background-color: ${state.scBgColor}; color: ${state.scTextColor}; }
    ${(state.showTail && state.avatarOutside) ? `.chat-block.superchat .chat-bubble { --tail-bg: ${state.scBgColor}; }` : ''}
    .chat-block.superchat .sc-header { background-color: rgba(0,0,0,0.2); }
    ` : `
    .chat-block.superchat.sc-tier-1 ${state.avatarOutside ? '.chat-body' : ''} { background-color: #1565c0; color: #ffffff; }
    .chat-block.superchat.sc-tier-2 ${state.avatarOutside ? '.chat-body' : ''} { background-color: #00b8d4; color: #ffffff; }
    .chat-block.superchat.sc-tier-3 ${state.avatarOutside ? '.chat-body' : ''} { background-color: #00bfa5; color: #ffffff; }
    .chat-block.superchat.sc-tier-4 ${state.avatarOutside ? '.chat-body' : ''} { background-color: #ffb300; color: #ffffff; }
    .chat-block.superchat.sc-tier-5 ${state.avatarOutside ? '.chat-body' : ''} { background-color: #e65100; color: #ffffff; }
    .chat-block.superchat.sc-tier-6 ${state.avatarOutside ? '.chat-body' : ''} { background-color: #c2185b; color: #ffffff; }
    .chat-block.superchat.sc-tier-7 ${state.avatarOutside ? '.chat-body' : ''} { background-color: #d32f2f; color: #ffffff; }
    ${(state.showTail && state.avatarOutside) ? `
    .chat-block.superchat.sc-tier-1 .chat-bubble { --tail-bg: #1565c0; }
    .chat-block.superchat.sc-tier-2 .chat-bubble { --tail-bg: #00b8d4; }
    .chat-block.superchat.sc-tier-3 .chat-bubble { --tail-bg: #00bfa5; }
    .chat-block.superchat.sc-tier-4 .chat-bubble { --tail-bg: #ffb300; }
    .chat-block.superchat.sc-tier-5 .chat-bubble { --tail-bg: #e65100; }
    .chat-block.superchat.sc-tier-6 .chat-bubble { --tail-bg: #c2185b; }
    .chat-block.superchat.sc-tier-7 .chat-bubble { --tail-bg: #d32f2f; }
    ` : ''}
    .chat-block.superchat.sc-tier-1 .sc-header { background-color: #0d47a1; color: #ffffff; }
    .chat-block.superchat.sc-tier-2 .sc-header { background-color: #00838f; color: #ffffff; }
    .chat-block.superchat.sc-tier-3 .sc-header { background-color: #00796b; color: #ffffff; }
    .chat-block.superchat.sc-tier-4 .sc-header { background-color: #ffa000; color: #ffffff; }
    .chat-block.superchat.sc-tier-5 .sc-header { background-color: #bf360c; color: #ffffff; }
    .chat-block.superchat.sc-tier-6 .sc-header { background-color: #880e4f; color: #ffffff; }
    .chat-block.superchat.sc-tier-7 .sc-header { background-color: #b71c1c; color: #ffffff; }
    `}
    ` : ''}
    .chat-avatar {
      width: ${state.iconSize}px;
      height: ${state.iconSize}px;
      border-radius: ${state.iconRadius}%;
      object-fit: cover;
      display: ${state.showIcon ? 'block' : 'none'};
      flex-shrink: 0;
    }
    .chat-author {
      color: ${state.authorColor};
      font-weight: ${state.authorWeight};
      display: inline-block;
      margin-right: 4px;
    }
    .chat-badge {
      width: 14px;
      height: 14px;
      vertical-align: middle;
      display: ${state.showBadge ? 'inline-block' : 'none'};
    }
    .chat-message {
      text-shadow: ${textShadowCss};
      word-break: break-words;
    }
    @keyframes animIn {
      ${animInKeyframes}
    }
  </style>
</head>
<body>
  <div id="chat-wrapper">
    <div id="chat-container"></div>
  </div>
  <script>
    (function() {
      const container = document.getElementById('chat-container');
      const displayDuration = ${state.displayDuration};

      function parseAmount(text) {
        if (!text) return 1000;
        const numStr = text.replace(/[^0-9]/g, '');
        return parseInt(numStr, 10) || 1000;
      }
      
      function getTierClass(amount) {
        if (amount < 200) return 'sc-tier-1';
        if (amount < 500) return 'sc-tier-2';
        if (amount < 1000) return 'sc-tier-3';
        if (amount < 2000) return 'sc-tier-4';
        if (amount < 5000) return 'sc-tier-5';
        if (amount < 10000) return 'sc-tier-6';
        return 'sc-tier-7';
      }

      const messageQueue = [];

      function connectWebSocket() {
        const ws = new WebSocket('ws://127.0.0.1:4456');
        
        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            // 届いたデータを直接描画せず、一旦キュー（待ち行列）に入れる
            messageQueue.push(data);
          } catch (err) {
            console.error('Chat parsing error:', err);
          }
        };

        ws.onclose = () => {
          // 接続が切れた場合、3秒後に自動で再接続を試みる
          setTimeout(connectWebSocket, 3000);
        };
      }

      // 偽装ロジック：一定間隔でキューを消化して滑らかに表示する
      setInterval(() => {
        if (messageQueue.length > 0) {
          // コメントが激流でキューが溜まりすぎた場合は、一度に複数処理して詰まりを防ぐ
          const processCount = messageQueue.length > 15 ? 3 : (messageQueue.length > 5 ? 2 : 1);
          
          for (let i = 0; i < processCount; i++) {
             if (messageQueue.length === 0) break;
             const data = messageQueue.shift();
             renderMessage(data);
          }
        }
      }, 250); // 0.25秒間隔でスルスルと出す（アニメーション時間との相性が良い）

      function renderMessage(data) {
        if (!data.message && !data.superchat && !data.is_member) return;

        const block = document.createElement('div');
        block.className = \`chat-block \${data.platform || 'youtube'}\`;

        if (data.is_member) block.classList.add('member');
        if (data.is_moderator) block.classList.add('moderator');

        if (data.superchat) {
          block.classList.add('superchat');
          const amount = parseAmount(data.superchat.amount);
          block.classList.add(getTierClass(amount));
        }

        const nameColorStyle = data.author_color ? \`color: \${data.author_color} !important;\` : '';
        const avatarHtml = data.author_icon 
          ? \`<img src="\${data.author_icon}" class="chat-avatar">\` 
          : '';

        let headerHtml = '';
        if (data.superchat) {
          headerHtml = \`<div class="sc-header">
            <span class="chat-author" style="color:inherit;">\${data.author_name}</span>
            <span class="sc-amount">\${data.superchat.amount}</span>
          </div>\`;
        }

        block.innerHTML = \`
          \${avatarHtml}
          <div class="chat-body">
            \${headerHtml}
            \${!data.superchat ? \`<div class="chat-author" style="\${nameColorStyle}">\${data.author_name}</div>\` : ''}
            <div class="chat-message">\${data.superchat ? data.superchat.message : data.message}</div>
          </div>
        \`;

        container.appendChild(block);
        
        if (displayDuration > 0) {
          setTimeout(() => {
            block.style.opacity = '0';
            block.style.transition = '${state.animOut === 'fade' ? 'opacity 0.5s ease' : 'none'}';
            setTimeout(() => block.remove(), 500);
          }, displayDuration * 1000);
        }
        
        // メモリリーク防止: 最大表示数を50件に制限
        while (container.children.length > 50) { 
          container.removeChild(container.firstChild); 
        }
      }

      connectWebSocket();
    })();
  </script>
</body>
</html>`;
  
  elements.codePreviewArea.textContent = html;
  return html;
}