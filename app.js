// ============ 每日学习工作台 · 交互逻辑 ============
const BASE_DATE = Date.UTC(2024, 0, 1);
const STORAGE_KEY = 'study-workbench-state-v1';
const MODULES = ['quote', 'story', 'word', 'phrase', 'formula', 'puzzle', 'olympiad', 'geo', 'physics'];

const $ = (id) => document.getElementById(id);

function getDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getDayIndex(date = new Date()) {
  const utc = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.floor((utc - BASE_DATE) / 86400000);
}

function shiftDateKey(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return getDateKey(d);
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      return {
        learned: s.learned || {},
        checkIn: s.checkIn || { last: '', streak: 0, total: 0 },
        offsets: s.offsets || { chinese: 0, english: 0, math: 0, geo: 0, physics: 0 }
      };
    }
  } catch (e) { /* 忽略损坏的本地数据 */ }
  return {
    learned: {},
    checkIn: { last: '', streak: 0, total: 0 },
    offsets: { chinese: 0, english: 0, math: 0, geo: 0, physics: 0 }
  };
}

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* 隐私模式下忽略 */ }
}

const state = loadState();
let currentKey = getDateKey();
let dayIndex = getDayIndex();

function pick(list, offset = 0) {
  const i = ((dayIndex + offset) % list.length + list.length) % list.length;
  return list[i];
}

// ---------- 顶部信息 ----------
function renderHeader() {
  const now = new Date();
  const hour = now.getHours();
  const greet = hour < 11 ? '早上好' : hour < 14 ? '中午好' : hour < 18 ? '下午好' : '晚上好';
  $('greeting').textContent = `${greet}！语文 · 数学 · 英语 · 地理 · 物理，每天都有新收获`;
  $('today-date').textContent = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日`;
  $('today-weekday').textContent = '星期' + ['日', '一', '二', '三', '四', '五', '六'][now.getDay()];
  $('streak-num').textContent = state.checkIn.streak;

  const btn = $('checkin-btn');
  const tip = $('checkin-tip');
  if (state.checkIn.last === currentKey) {
    btn.textContent = '今日已打卡 ✓';
    btn.classList.add('done');
    tip.textContent = `已累计学习 ${state.checkIn.total} 天，真棒！`;
  } else {
    btn.textContent = '今日打卡';
    btn.classList.remove('done');
    tip.textContent = '完成学习后记得打卡哦';
  }
}

// ---------- 语文 ----------
function renderChinese() {
  const offset = state.offsets.chinese;
  const quote = pick(DAILY_QUOTES, offset);
  const story = pick(STORIES, offset);
  $('quote-text').textContent = quote.text;
  $('quote-from').textContent = '—— ' + quote.from;
  $('quote-explain').textContent = quote.explain || '';
  $('story-title').textContent = story.title;
  $('story-summary').textContent = story.summary;
  $('story-moral').textContent = '道理：' + story.moral;
  $('story-usage').textContent = story.usage || '';
  $('story-example').textContent = story.example || '';
  $('story-tags').innerHTML = story.tags.map(t => `<span>${t}</span>`).join('');
}

// ---------- 英语 ----------
function renderEnglish() {
  const offset = state.offsets.english;
  const word = pick(WORDS, offset);
  const phrase = pick(PHRASES, offset);
  $('word-text').textContent = word.word;
  $('word-phonetic').textContent = word.phonetic;
  $('word-pos').textContent = word.pos;
  $('word-meaning').textContent = word.meaning;
  $('word-sentence').textContent = word.sentence;
  $('word-translation').textContent = word.translation;
  $('root-rule').textContent = word.root || '';
  $('root-derived').textContent = word.derived || '';
  $('phrase-en').textContent = phrase.en;
  $('phrase-zh').textContent = phrase.zh;
}

// ---------- 数学 ----------
function renderMath() {
  const offset = state.offsets.math;
  const formula = pick(FORMULAS, offset);
  const puzzle = pick(PUZZLES, offset);
  $('formula-name').textContent = formula.name;
  $('formula-expr').textContent = formula.expression;
  $('formula-note').textContent = formula.note;
  $('formula-example').textContent = formula.example;
  $('puzzle-question').textContent = puzzle.question;
  $('puzzle-answer-text').textContent = puzzle.answer;
  $('puzzle-analysis').textContent = '思路：' + puzzle.analysis;
  $('puzzle-answer').classList.remove('open');
  $('answer-btn').textContent = '💡 先想一想，再看答案';
  const olympiad = pick(OLYMPIAD, state.offsets.math || 0);
  $('olympiad-question').textContent = olympiad.question;
  $('olympiad-answer-text').textContent = olympiad.answer;
  $('olympiad-analysis').textContent = '讲解：' + olympiad.analysis;
  $('olympiad-answer').classList.remove('open');
  $('olympiad-btn').textContent = '🏆 先挑战，再看讲解';
}

function renderGeo() {
  const fact = pick(GEO_FACTS, state.offsets.geo || 0);
  $('geo-title').textContent = fact.title;
  $('geo-content').textContent = fact.content;
  $('geo-point').textContent = fact.point || '';
  $('geo-explain').textContent = fact.explain || '';
}

function renderPhysics() {
  const fact = pick(PHYSICS_FACTS, state.offsets.physics || 0);
  $('physics-title').textContent = fact.title;
  $('physics-content').textContent = fact.content;
  $('physics-point').textContent = fact.point || '';
  $('physics-explain').textContent = fact.explain || '';
}

// ---------- 学会状态 ----------
function renderLearnButtons() {
  MODULES.forEach(m => {
    const btn = document.querySelector(`[data-learn="${m}"]`);
    if (!btn) return;
    const done = state.learned[m] === currentKey;
    btn.classList.toggle('done', done);
    btn.textContent = done ? '已学会 ✓' : '学会了';
    btn.disabled = done;
  });
  const count = MODULES.filter(m => state.learned[m] === currentKey).length;
  $('progress-count').textContent = `${count} / 9 已学会`;
  $('progress-fill').style.width = `${(count / 9) * 100}%`;
  const msgs = [
    '新的一天开始了，快来开启今天的学习吧！',
    '很棒！继续保持，今天的知识在等你。',
    '渐入佳境，每一份努力都算数。',
    '已经完成一半啦，再加把劲！',
    '就差一点点，坚持就是胜利！',
    '太棒了！今日任务全部完成，记得打卡哦！',
    '真了不起！八项任务已完成，继续加油！',
    '全部完成！你是今天的学习小达人！',
    '太厉害了！九项任务全部掌握，明天见！',
    '完美！今天的学习全部完成，记得打卡哦！'
  ];
  $('progress-msg').textContent = msgs[count];
}

function renderAll() {
  renderHeader();
  renderChinese();
  renderEnglish();
  renderMath();
  renderGeo();
  renderPhysics();
  renderLearnButtons();
}

// ---------- 事件绑定 ----------
document.querySelectorAll('[data-learn]').forEach(btn => {
  btn.addEventListener('click', () => {
    state.learned[btn.dataset.learn] = currentKey;
    saveState();
    renderLearnButtons();
  });
});

document.querySelectorAll('[data-shuffle]').forEach(btn => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.shuffle;
    state.offsets[key] = (state.offsets[key] || 0) + 1;
    saveState();
    if (key === 'chinese') renderChinese();
    if (key === 'english') renderEnglish();
    if (key === 'math') renderMath();
    if (key === 'geo') renderGeo();
    if (key === 'physics') renderPhysics();
  });
});

$('checkin-btn').addEventListener('click', () => {
  if (state.checkIn.last === currentKey) return;
  state.checkIn.streak = state.checkIn.last === shiftDateKey(-1) ? state.checkIn.streak + 1 : 1;
  state.checkIn.last = currentKey;
  state.checkIn.total += 1;
  saveState();
  renderHeader();
  $('progress-msg').textContent = '打卡成功！明天见，继续加油！';
});

$('story-expand').addEventListener('click', (e) => {
  const box = $('story-extra');
  const open = box.classList.toggle('open');
  e.currentTarget.textContent = open ? '收起素材 ▴' : '展开完整素材 ▾';
});

$('answer-btn').addEventListener('click', (e) => {
  const box = $('puzzle-answer');
  const open = box.classList.toggle('open');
  e.currentTarget.textContent = open ? '收起答案 ▴' : '💡 先想一想，再看答案';
});

$('olympiad-btn').addEventListener('click', (e) => {
  const box = $('olympiad-answer');
  const open = box.classList.toggle('open');
  e.currentTarget.textContent = open ? '收起讲解 ▴' : '🏆 先挑战，再看讲解';
});

function speak(text) {
  if (!('speechSynthesis' in window)) {
    alert('当前浏览器不支持朗读功能，请使用 Chrome 或 Edge 浏览器。');
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  utterance.rate = 0.85;
  window.speechSynthesis.speak(utterance);
}

document.querySelectorAll('[data-speak]').forEach(btn => {
  btn.addEventListener('click', () => {
    if (btn.dataset.speak === 'word') {
      speak($('word-text').textContent + ', ' + $('word-sentence').textContent);
    } else {
      speak($('phrase-en').textContent);
    }
  });
});

// 跨天自动刷新（页面长时间打开时也能更新）
setInterval(() => {
  const key = getDateKey();
  if (key !== currentKey) {
    currentKey = key;
    dayIndex = getDayIndex();
    renderAll();
  }
}, 60000);

renderAll();
