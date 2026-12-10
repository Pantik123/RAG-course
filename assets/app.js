/* ===== RAG-курс: навігація, прогрес, тести, практичні завдання =====
   Прогрес зберігається у localStorage браузера (нічого нікуди не надсилається). */

const LEVELS = {
  1: { name: "Рівень 1 · Початківець", short: "Початківець" },
  2: { name: "Рівень 2 · Середній", short: "Середній" },
  3: { name: "Рівень 3 · Просунутий", short: "Просунутий" },
  4: { name: "Фінал", short: "Фінал" },
  5: { name: "Проєкт 1 · Журнал подій", short: "Проєкт 1" },
};

const COURSE = [
  { id: "m01", level: 1, title: "Що таке штучний інтелект", time: "1–1.5 год", result: "журнал навчання" },
  { id: "m02", level: 1, title: "Генеративний ШІ та LLM: як це працює і як користуватись", time: "1.5–2 год", result: "досліди з чат-ботом" },
  { id: "m03", level: 1, title: "RAG: що це і навіщо. Архітектура нашого продукту", time: "1.5 год", result: "ручний RAG + схема" },
  { id: "m04", level: 1, title: "Робоче середовище: Python, VS Code, Git, Ollama", time: "2–3 год", result: "situation-analyst/" },
  { id: "m05", level: 1, title: "Python-мінімум для ШІ-проєктів", time: "3–4 год", result: "playground/05_*.py" },
  { id: "m06", level: 1, title: "Розмова з LLM з коду", time: "2 год", result: "analyst/llm.py" },
  { id: "m07", level: 1, title: "Промпт-інжиніринг для аналітики", time: "2 год", result: "analyst/prompts.py" },
  { id: "m08", level: 2, title: "Ембедінги та семантичний пошук", time: "2 год", result: "analyst/embeddings.py" },
  { id: "m09", level: 2, title: "RAG з нуля на 60 рядках", time: "2 год", result: "playground/09_mini_rag.py" },
  { id: "m10", level: 2, title: "Документи, чанкінг і метадані", time: "2–3 год", result: "loader.py, chunker.py" },
  { id: "m11", level: 2, title: "Векторна база даних ChromaDB", time: "2 год", result: "store.py, index.py" },
  { id: "m12", level: 2, title: "Повний RAG-пайплайн з посиланнями на джерела", time: "2–3 год", result: "analyst/rag.py" },
  { id: "m13", level: 3, title: "Структурований витяг фактів і висновки", time: "3 год", result: "analyst/extract.py" },
  { id: "m14", level: 3, title: "Генерація довідок (map-reduce)", time: "2–3 год", result: "analyst/briefing.py" },
  { id: "m15", level: 3, title: "Аналіз змін: сьогодні vs тиждень тому", time: "3–4 год", result: "analyst/compare.py" },
  { id: "m16", level: 3, title: "Якість: гібридний пошук та оцінювання", time: "3 год", result: "retrieval.py, eval/" },
  { id: "m17", level: 3, title: "Продукт: API, веб-інтерфейс, безпека", time: "3–4 год", result: "app/api.py, app/ui.py" },
  { id: "m18", level: 3, title: "Вибір стеку та архітектури. Друга модель через OpenAI API", time: "2–3 год", result: "llm.py, docs/decisions.md" },
  { id: "m19", level: 3, title: "Архітектура коду: сервіс, репозиторій, чиста архітектура, DDD", time: "3 год", result: "incidents/, tests/" },
  { id: "final", level: 4, title: "Фінальний проєкт «Аналітик обстановки»", time: "1–2 тижні", result: "готовий продукт" },
  { id: "p1", level: 5, title: "Задача, профілі та база записів", time: "3 год", result: "journal/db.py, importer.py" },
  { id: "p2", level: 5, title: "Аудіо → текст → перевірка → база", time: "2–3 год", result: "journal/audio.py" },
  { id: "p3", level: 5, title: "Сеанси й підрахунки", time: "2 год", result: "sessions.py, stats.py" },
  { id: "p4", level: 5, title: "Події: правила проти LLM", time: "3–4 год", result: "events.py, check.py" },
  { id: "p5", level: 5, title: "Зміни за тиждень і щоденне зведення", time: "3 год", result: "changes.py, digest.py" },
  { id: "p6", level: 5, title: "Питання, інтерфейс і щоденний запуск", time: "4 год", result: "готова програма" },
];

const STORE_KEY = "rag-course-progress-v1";
const loadState = () => { try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch { return {}; } };
const saveState = (s) => localStorage.setItem(STORE_KEY, JSON.stringify(s));
const state = loadState();
state.done = state.done || {};
state.quiz = state.quiz || {};
state.tasks = state.tasks || {};

const ROOT = document.body.dataset.root || "";
const PAGE = document.body.dataset.page || "index";
// номер у меню: 01…18, ★ для фіналу, П1…П6 для кроків проєкту
const numOf = (m, i) => (m.id === "final" ? "★" : m.id[0] === "p" ? "П" + m.id.slice(1) : String(i + 1).padStart(2, "0"));
const hrefFor = (id) => (id === "index" ? ROOT + "index.html" : ROOT + "modules/" + id + ".html");

function progressPct() {
  const n = COURSE.filter((m) => state.done[m.id]).length;
  return { n, total: COURSE.length, pct: Math.round((n / COURSE.length) * 100) };
}

/* ---------- Sidebar ---------- */
function buildSidebar() {
  const sb = document.getElementById("sidebar");
  if (!sb) return;
  const p = progressPct();
  let html = `<a class="brand" href="${hrefFor("index")}">🧭 RAG-курс<small>Від нуля до «Аналітика обстановки»</small></a>
    <div class="progress-mini">Пройдено ${p.n} з ${p.total} (${p.pct}%)<div class="bar"><span style="width:${p.pct}%"></span></div></div>
    <a class="nav-item ${PAGE === "index" ? "active" : ""}" href="${hrefFor("index")}"><span class="st">🗺️</span><span>Роадмап і як навчатися</span></a>
    <a class="nav-item ${PAGE === "code" ? "active" : ""}" href="${hrefFor("code")}"><span class="st">🧩</span><span>Карта коду</span></a>`;
  let lvl = 0;
  COURSE.forEach((m, i) => {
    if (m.level !== lvl) { lvl = m.level; html += `<div class="nav-level l${lvl}">${LEVELS[lvl].name}</div>`; }
    const done = state.done[m.id];
    const num = numOf(m, i);
    html += `<a class="nav-item ${done ? "done" : ""} ${PAGE === m.id ? "active" : ""}" href="${hrefFor(m.id)}">
      <span class="st">${done ? "✔" : num}</span><span>${m.title}</span></a>`;
  });
  sb.innerHTML = html;
  const t = document.getElementById("menu-toggle");
  if (t) t.onclick = () => document.body.classList.toggle("menu-open");
}

/* ---------- Header for module pages ---------- */
function buildHeader() {
  const el = document.getElementById("module-head");
  if (!el) return;
  const idx = COURSE.findIndex((m) => m.id === PAGE);
  const m = COURSE[idx];
  const goals = el.dataset.goals ? el.dataset.goals.split("|") : [];
  el.className = "module-head";
  el.innerHTML = `<span class="badge l${m.level}">${LEVELS[m.level].short}</span>
    <span class="badge time">⏱ ${m.time}</span>
    <span class="badge time">📦 Результат: ${m.result}</span>
    <h1>${m.id === "final" ? "" : m.id[0] === "p" ? "Крок " + m.id.slice(1) + ". " : "Модуль " + (idx + 1) + ". "}${m.title}</h1>
    ${goals.length ? `<strong>Після модуля ти зможеш:</strong><ul class="goals">${goals.map((g) => `<li>${g}</li>`).join("")}</ul>` : ""}`;
  document.title = m.title + " · RAG-курс";
}

/* ---------- Table of contents ---------- */
function buildToc() {
  const toc = document.getElementById("toc");
  if (!toc) return;
  const hs = [...document.querySelectorAll(".content h2")];
  hs.forEach((h, i) => { if (!h.id) h.id = "s" + (i + 1); });
  toc.className = "toc";
  toc.innerHTML = "<strong>Зміст:</strong> " + hs.map((h) => `<a href="#${h.id}">${h.textContent}</a>`).join(" · ");
}

/* ---------- Code: copy buttons + simple comment highlight ---------- */
function enhanceCode() {
  document.querySelectorAll("pre:not(.out)").forEach((pre) => { // .out — приклад виводу, не код
    const code = pre.querySelector("code") || pre;
    // підсвічуємо коментарі (# ... та // ...), не чіпаючи URL
    code.innerHTML = code.innerHTML.replace(/(^|\s)(#(?!!)[^\n]*|\/\/ [^\n]*)/g, '$1<span class="c">$2</span>');
    const b = document.createElement("button");
    b.className = "copy-btn"; b.textContent = "Копіювати";
    b.onclick = () => {
      navigator.clipboard.writeText(code.innerText).then(() => { b.textContent = "Скопійовано ✓"; setTimeout(() => (b.textContent = "Копіювати"), 1500); });
    };
    pre.appendChild(b);
  });
}

/* ---------- Practice tasks ---------- */
function enhanceTasks() {
  document.querySelectorAll(".task").forEach((t, i) => {
    const key = PAGE + ":" + (t.dataset.task || i);
    const lab = document.createElement("label");
    lab.className = "task-check";
    lab.innerHTML = `<input type="checkbox"> виконано`;
    const cb = lab.querySelector("input");
    cb.checked = !!state.tasks[key];
    t.classList.toggle("checked", cb.checked);
    cb.onchange = () => { state.tasks[key] = cb.checked; saveState(state); t.classList.toggle("checked", cb.checked); };
    t.prepend(lab);
  });
}

/* ---------- Quiz ---------- */
function buildQuiz() {
  const holder = document.getElementById("quiz");
  const dataEl = document.getElementById("quiz-data");
  if (!holder || !dataEl) return;
  const qs = JSON.parse(dataEl.textContent);
  holder.className = "quiz";
  holder.innerHTML = qs.map((q, qi) => `
    <div class="q" data-a="${q.a}">
      <div class="q-title">${qi + 1}. ${q.q}</div>
      ${q.options.map((o, oi) => `<label><input type="radio" name="q${qi}" value="${oi}">${o}</label>`).join("")}
      <div class="why">💬 ${q.why || ""}</div>
    </div>`).join("") +
    `<div class="quiz-actions"><button class="btn" id="quiz-check">Перевірити</button>
     <button class="btn secondary" id="quiz-reset">Спробувати ще раз</button>
     <span class="score" id="quiz-score"></span></div>`;
  const prev = state.quiz[PAGE];
  if (prev) document.getElementById("quiz-score").textContent = `Найкращий результат: ${prev.best}/${qs.length}`;

  document.getElementById("quiz-check").onclick = () => {
    let ok = 0;
    holder.querySelectorAll(".q").forEach((qEl) => {
      const a = +qEl.dataset.a;
      qEl.querySelectorAll("label").forEach((l, li) => {
        l.classList.remove("correct", "wrong");
        const inp = l.querySelector("input");
        if (li === a) l.classList.add("correct");
        else if (inp.checked) l.classList.add("wrong");
      });
      const chosen = qEl.querySelector("input:checked");
      if (chosen && +chosen.value === a) ok++;
    });
    holder.classList.add("checked");
    const best = Math.max(ok, (state.quiz[PAGE] || {}).best || 0);
    state.quiz[PAGE] = { last: ok, best, total: qs.length };
    saveState(state);
    const pct = Math.round((ok / qs.length) * 100);
    document.getElementById("quiz-score").textContent =
      `Результат: ${ok}/${qs.length} (${pct}%) ` + (pct >= 80 ? "— чудово! 🎉" : "— перечитай теорію та спробуй ще раз (ціль ≥ 80%)");
  };
  document.getElementById("quiz-reset").onclick = () => {
    holder.classList.remove("checked");
    holder.querySelectorAll("input").forEach((i) => (i.checked = false));
    holder.querySelectorAll("label").forEach((l) => l.classList.remove("correct", "wrong"));
    document.getElementById("quiz-score").textContent = "";
  };
}

/* ---------- Complete button + pager ---------- */
function buildFooter() {
  const el = document.getElementById("module-end");
  if (!el) return;
  const idx = COURSE.findIndex((m) => m.id === PAGE);
  const prev = idx > 0 ? COURSE[idx - 1] : null;
  const next = idx < COURSE.length - 1 ? COURSE[idx + 1] : null;
  const render = () => {
    const done = !!state.done[PAGE];
    el.innerHTML = `<div class="complete-box">
        ${done ? "✅ Модуль позначено як пройдений" : "Виконав практику і тест на ≥ 80%? Познач модуль пройденим."}<br><br>
        <button class="btn ${done ? "secondary" : "ok"}" id="toggle-done">${done ? "Зняти позначку" : "✔ Позначити модуль пройденим"}</button>
      </div>
      <div class="pager">
        ${prev ? `<a href="${hrefFor(prev.id)}"><small>← Назад</small>${prev.title}</a>` : `<a href="${hrefFor("index")}"><small>← Назад</small>Роадмап</a>`}
        ${next ? `<a class="next" href="${hrefFor(next.id)}"><small>Далі →</small>${next.title}</a>` : `<a class="next" href="${hrefFor("index")}"><small>Далі →</small>Роадмап</a>`}
      </div>`;
    document.getElementById("toggle-done").onclick = () => {
      state.done[PAGE] = !state.done[PAGE]; saveState(state); render(); buildSidebar();
    };
  };
  render();
}

/* ---------- Roadmap on index ---------- */
function buildRoadmap() {
  const el = document.getElementById("roadmap");
  if (!el) return;
  const desc = {
    1: "Розуміння ШІ та LLM, налаштоване середовище, перші програми, що «говорять» з моделлю.",
    2: "Ембедінги, векторна БД і повноцінний RAG, що відповідає на питання з посиланнями на джерела.",
    3: "Витяг фактів, довідки, аналіз змін у часі, оцінювання якості та готовий продукт з інтерфейсом.",
    4: "Збираєш усе в один продукт і доводиш до робочого стану на своїх даних.",
    5: "Окрема програма з нуля за шість кроків: база записів, щоденне зведення, зміни за тиждень і відповіді на питання.",
  };
  let html = "";
  [1, 2, 3, 4, 5].forEach((lvl) => {
    html += `<div class="rm-level"><h3><span class="badge l${lvl}">${LEVELS[lvl].name}</span></h3><p>${desc[lvl]}</p>`;
    COURSE.forEach((m, i) => {
      if (m.level !== lvl) return;
      const done = state.done[m.id];
      const q = state.quiz[m.id];
      html += `<a class="rm-step ${done ? "done" : ""}" href="${hrefFor(m.id)}">
        <span class="num">${numOf(m, i)}</span>
        <span class="t">${m.title}<small>⏱ ${m.time} · 📦 <span class="artifact-tag">${m.result}</span></small></span>
        <span class="res">${done ? "✔ пройдено" : ""}${q ? ` · тест ${q.best}/${q.total}` : ""}</span></a>`;
    });
    html += `</div>`;
  });
  el.innerHTML = html;
  const p = progressPct();
  const big = document.getElementById("big-progress");
  if (big) big.innerHTML = `<strong>Твій прогрес: ${p.n} з ${p.total} модулів (${p.pct}%)</strong><div class="bar" style="height:12px"><span style="width:${p.pct}%"></span></div>`;
  const reset = document.getElementById("reset-progress");
  if (reset) reset.onclick = () => { if (confirm("Скинути весь прогрес курсу?")) { localStorage.removeItem(STORE_KEY); location.reload(); } };
}

/* ---------- Лабораторія: temperature і top_p (модуль 2) ---------- */
const SAMPLING_TOKENS = [["напружена", 3.0], ["стабільна", 2.4], ["складна", 1.9], ["контрольована", 1.2], ["невідома", 0.2], ["фіолетова", -1.5]];

function samplingProbs(temperature, topP) {
  if (temperature === 0) return SAMPLING_TOKENS.map((_, i) => (i === 0 ? 1 : 0)); // завжди найімовірніший
  const exp = SAMPLING_TOKENS.map(([, logit]) => Math.exp(logit / temperature));
  const sum = exp.reduce((a, b) => a + b, 0);
  const probs = exp.map((e) => e / sum); // токени вже впорядковані за спаданням
  let acc = 0;
  const kept = probs.map((p) => { const keep = acc < topP - 1e-9; acc += p; return keep ? p : 0; });
  const keptSum = kept.reduce((a, b) => a + b, 0);
  return kept.map((p) => p / keptSum);
}

function buildSamplingLab() {
  const el = document.getElementById("lab-sampling");
  if (!el) return;
  el.className = "lab";
  el.innerHTML = `<div class="lab-controls">
      <label>temperature: <output id="ls-t"></output><input type="range" id="ls-temp" min="0" max="2" step="0.1" value="0.7"></label>
      <label>top_p: <output id="ls-p"></output><input type="range" id="ls-topp" min="0.1" max="1" step="0.05" value="1"></label>
    </div>
    <p class="lab-prompt">Обстановка в громаді сьогодні <strong>…</strong></p>
    <div id="ls-bars"></div>
    <button class="btn" id="ls-run">Згенерувати 10 разів</button>
    <p id="ls-out" class="lab-out" aria-live="polite"></p>`;
  const $ = (id) => document.getElementById(id);
  let probs = [];
  const render = () => {
    const t = +$("ls-temp").value, p = +$("ls-topp").value;
    $("ls-t").textContent = t.toFixed(1);
    $("ls-p").textContent = p.toFixed(2);
    probs = samplingProbs(t, p);
    $("ls-bars").innerHTML = SAMPLING_TOKENS.map(([w], i) => `<div class="lab-row ${probs[i] ? "" : "off"}">
      <span>${w}</span><div class="bar"><span style="width:${probs[i] * 100}%"></span></div><span>${(probs[i] * 100).toFixed(1)}%</span></div>`).join("");
    $("ls-out").textContent = "";
  };
  $("ls-temp").oninput = $("ls-topp").oninput = render;
  $("ls-run").onclick = () => {
    const picks = Array.from({ length: 10 }, () => {
      let r = Math.random();
      const i = probs.findIndex((p) => (r -= p) < 0);
      return SAMPLING_TOKENS[i < 0 ? 0 : i][0];
    });
    $("ls-out").textContent = `${picks.join(" · ")}  (різних: ${new Set(picks).size})`;
  };
  render();
}

/* ---------- Лабораторія: chunk_size і overlap (модуль 10) ---------- */
/* Точна копія split_text() з analyst/chunker.py; tail — довжина перекриття на початку чанка. */
function splitText(text, size, overlap) {
  const units = [];
  text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean).forEach((par) => {
    if (par.length <= size) units.push(par);
    else units.push(...par.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean));
  });
  const chunks = [];
  let current = "", tailLen = 0;
  units.forEach((unit) => {
    if (current && current.length + unit.length + 2 > size) {
      chunks.push({ text: current, tail: tailLen });
      let tail = overlap ? current.slice(-overlap) : "";
      if (tail.includes(" ")) tail = tail.slice(tail.indexOf(" ") + 1);
      current = tail ? `…${tail}\n\n${unit}` : unit;
      tailLen = tail ? tail.length + 1 : 0;
    } else current = current ? `${current}\n\n${unit}` : unit;
  });
  if (current) chunks.push({ text: current, tail: tailLen });
  return chunks;
}

function buildChunkLab() {
  const el = document.getElementById("lab-chunks");
  const src = document.getElementById("lab-chunks-text");
  if (!el || !src) return;
  const text = src.textContent.trim();
  el.className = "lab";
  el.innerHTML = `<div class="lab-controls">
      <label>chunk_size: <output id="lc-s"></output><input type="range" id="lc-size" min="150" max="1000" step="50" value="300"></label>
      <label>overlap: <output id="lc-o"></output><input type="range" id="lc-over" min="0" max="200" step="10" value="60"></label>
    </div>
    <p id="lc-sum" aria-live="polite"></p><div id="lc-list"></div>`;
  const $ = (id) => document.getElementById(id);
  const render = () => {
    const size = +$("lc-size").value, overlap = +$("lc-over").value;
    $("lc-s").textContent = size;
    $("lc-o").textContent = overlap;
    const chunks = splitText(text, size, overlap);
    const longest = Math.max(...chunks.map((c) => c.text.length));
    $("lc-sum").innerHTML = `Чанків: <strong>${chunks.length}</strong> · найдовший: <strong>${longest}</strong> символів` +
      (longest > size ? " — більше за chunk_size: ліміт перевірено до додавання перекриття" : "");
    $("lc-list").innerHTML = "";
    chunks.forEach((c, i) => {
      const box = document.createElement("div");
      box.className = "lab-chunk";
      const title = document.createElement("small");
      title.textContent = `чанк ${i} · ${c.text.length} символів`;
      const mark = document.createElement("mark");
      mark.textContent = c.text.slice(0, c.tail);
      box.append(title, mark, c.text.slice(c.tail));
      $("lc-list").append(box);
    });
  };
  $("lc-size").oninput = $("lc-over").oninput = render;
  render();
}

/* Посилання з карти коду веде на згорнутий блок — розгортаємо його */
function openLinkedDetails() {
  const el = location.hash.startsWith("#code-") && document.getElementById(location.hash.slice(1));
  if (el) { el.open = true; el.scrollIntoView(); }
}
window.addEventListener("hashchange", openLinkedDetails);

document.addEventListener("DOMContentLoaded", () => {
  buildSamplingLab(); buildChunkLab();
  buildSidebar(); buildHeader(); enhanceCode(); enhanceTasks(); buildQuiz(); buildFooter(); buildRoadmap(); buildToc(); openLinkedDetails();
});
