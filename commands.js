const cats = Object.keys(COMMANDS);
const total = Object.values(COMMANDS).reduce((n, l) => n + l.length, 0);
$("total").textContent = total;
$("cat-total").textContent = cats.length;

const tabsEl = $("tabs");
const resultsEl = $("results");
const emptyEl = $("empty");
const qEl = $("q");
let active = "all"; // "all" or a lowercase category name

function fromHash() {
  const h = decodeURIComponent(location.hash.slice(1)).toLowerCase();
  active = cats.some((c) => c.toLowerCase() === h) ? h : "all";
}

function setActive(name) {
  active = name;
  qEl.value = "";
  history.replaceState(null, "", name === "all" ? location.pathname : "#" + name);
  render();
}

function renderTabs() {
  tabsEl.innerHTML = "";
  const searching = qEl.value.trim() !== "";
  [["all", "All", total]].concat(cats.map((c) => [c.toLowerCase(), c, COMMANDS[c].length])).forEach(([id, label, n]) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "tab";
    b.setAttribute("role", "tab");
    b.setAttribute("aria-selected", String(!searching && id === active));
    b.innerHTML = label + '<span class="n">' + n + "</span>";
    b.addEventListener("click", () => setActive(id));
    tabsEl.appendChild(b);
  });
}

function card(c, delay) {
  const el = document.createElement("article");
  el.className = "cmd";
  el.style.animationDelay = Math.min(delay, 14) * 16 + "ms";
  const top = document.createElement("div");
  top.className = "cmd-top";
  const name = document.createElement("span");
  name.className = "cmd-name";
  name.textContent = "/" + c[0];
  top.append(name);
  if (c[2]) {
    const dj = document.createElement("span");
    dj.className = "lock";
    dj.textContent = "DJ";
    dj.title = "Limited to DJs when DJ mode is on";
    top.append(dj);
  }
  const desc = document.createElement("p");
  desc.textContent = c[1];
  const use = document.createElement("button");
  use.type = "button";
  use.className = "usage";
  use.title = "Copy";
  use.innerHTML = "<code></code><span>Copy</span>";
  use.querySelector("code").textContent = c[3];
  use.addEventListener("click", async () => {
    const label = use.querySelector("span");
    try {
      await navigator.clipboard.writeText(c[3]);
      label.textContent = "Copied";
    } catch (e) {
      const r = document.createRange();
      r.selectNodeContents(use.querySelector("code"));
      const s = getSelection();
      s.removeAllRanges();
      s.addRange(r);
      label.textContent = "Press copy";
    }
    setTimeout(() => (label.textContent = "Copy"), 1400);
  });
  el.append(top, desc, use);
  return el;
}

function group(title, note, list, startAt) {
  const sec = document.createElement("section");
  sec.className = "group";
  sec.innerHTML = "<header><h2></h2><p></p></header>";
  sec.querySelector("h2").textContent = title;
  sec.querySelector("p").textContent = note;
  const grid = document.createElement("div");
  grid.className = "cmd-grid";
  list.forEach((c, i) => grid.append(card(c, startAt + i)));
  sec.append(grid);
  return sec;
}

function render() {
  const term = qEl.value.trim().toLowerCase();
  renderTabs();
  resultsEl.innerHTML = "";
  let count = 0;
  if (term) {
    const rows = [];
    cats.forEach((cat) => COMMANDS[cat].forEach((c) => {
      if (c[0].includes(term) || c[1].toLowerCase().includes(term)) rows.push(c);
    }));
    count = rows.length;
    if (count) resultsEl.append(group('Results for "' + qEl.value.trim() + '"', count + " found", rows, 0));
  } else {
    (active === "all" ? cats : cats.filter((c) => c.toLowerCase() === active)).forEach((cat) => {
      count += COMMANDS[cat].length;
      resultsEl.append(group(cat, CATEGORY_NOTES[cat], COMMANDS[cat], 0));
    });
  }
  emptyEl.hidden = count > 0;
}

qEl.addEventListener("input", render);
addEventListener("hashchange", () => { fromHash(); qEl.value = ""; render(); });
fromHash();
render();
