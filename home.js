/* ---------- live player demo ---------- */
const TRACKS = [
  { title: "Midnight Drive (Official Video)", artist: "Hoshi Ame", dur: 264, hue: 340 },
  { title: "Paper Lanterns",                  artist: "Yuzu Hana", dur: 221, hue: 200 },
  { title: "Static Bloom",                    artist: "Nami Rei",  dur: 185, hue: 270 },
];
const VOLUMES = [100, 50, 0];

const player = $("player");
const state = { i: 0, elapsed: 68, playing: true, shuffle: false, loop: false, vol: 0, panel: null, liked: false };
let last = performance.now();
let shownSecond = -1;

const fmt = (s) => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
const track = () => TRACKS[state.i];

function paintTrack() {
  const t = track();
  $("np-title").textContent = t.title;
  $("np-artist").textContent = t.artist;
  $("np-dur").textContent = fmt(t.dur);
  player.style.setProperty("--h", t.hue);
  shownSecond = -1;
  paintPanel();
}
function paintFoot() {
  $("np-foot").textContent =
    "Requested by staz.soo · Volume " + VOLUMES[state.vol] + "% · Loop " + (state.loop ? "Song" : "Off");
}
function paintPlayIcon() {
  $("ico-pause").hidden = !state.playing;
  $("ico-play").hidden = state.playing;
  $("btn-play").setAttribute("aria-label", state.playing ? "Pause" : "Play");
  player.classList.toggle("paused", !state.playing);
}
function paintPanel() {
  const el = $("panel");
  el.hidden = !state.panel;
  if (state.panel === "queue") {
    const next = [1, 2].map((n) => TRACKS[(state.i + n) % TRACKS.length]);
    el.innerHTML = "<b>Up next</b><ol>" + next.map((t) => "<li>" + t.title + " · " + fmt(t.dur) + "</li>").join("") + "</ol>";
  } else if (state.panel === "lyrics") {
    el.innerHTML = "<b>Lyrics</b><br>Lyrics for the song that is playing show up here, right in Discord.";
  }
  $("btn-queue").classList.toggle("on", state.panel === "queue");
  $("btn-lyrics").classList.toggle("on", state.panel === "lyrics");
}

function go(step) {
  state.i = (state.i + step + TRACKS.length) % TRACKS.length;
  state.elapsed = 0;
  paintTrack();
}

function frame(now) {
  const dt = Math.min(0.25, (now - last) / 1000);
  last = now;
  if (state.playing) {
    state.elapsed += dt;
    if (state.elapsed >= track().dur) {
      if (state.loop) state.elapsed = 0;
      else go(state.shuffle ? 1 + Math.floor(Math.random() * (TRACKS.length - 1)) : 1);
    }
  }
  // bar moves every frame, the clock text only when the second changes
  $("np-fill").style.width = (state.elapsed / track().dur) * 100 + "%";
  const sec = Math.floor(state.elapsed);
  if (sec !== shownSecond) {
    shownSecond = sec;
    $("np-cur").textContent = fmt(sec);
  }
  requestAnimationFrame(frame);
}

$("btn-play").addEventListener("click", () => { state.playing = !state.playing; paintPlayIcon(); });
$("btn-next").addEventListener("click", () => go(1));
$("btn-prev").addEventListener("click", () => (state.elapsed > 4 ? ((state.elapsed = 0), (shownSecond = -1)) : go(-1)));
$("btn-shuffle").addEventListener("click", (e) => { state.shuffle = !state.shuffle; e.currentTarget.classList.toggle("on", state.shuffle); });
$("btn-loop").addEventListener("click", (e) => { state.loop = !state.loop; e.currentTarget.classList.toggle("on", state.loop); paintFoot(); });
$("btn-queue").addEventListener("click", () => { state.panel = state.panel === "queue" ? null : "queue"; paintPanel(); });
$("btn-lyrics").addEventListener("click", () => { state.panel = state.panel === "lyrics" ? null : "lyrics"; paintPanel(); });
$("btn-volume").addEventListener("click", () => { state.vol = (state.vol + 1) % VOLUMES.length; paintFoot(); });
$("btn-like").addEventListener("click", (e) => {
  state.liked = !state.liked;
  e.currentTarget.classList.toggle("on", state.liked);
  e.currentTarget.textContent = state.liked ? "Liked" : "Like";
});

paintTrack();
paintPlayIcon();
paintFoot();
requestAnimationFrame(frame);

/* ---------- category cards (data comes from commands-data.js) ---------- */
const catGrid = $("cat-grid");
Object.keys(COMMANDS).forEach((cat) => {
  const list = COMMANDS[cat];
  const a = document.createElement("a");
  a.className = "cat";
  a.href = "commands.html#" + cat.toLowerCase();
  const sample = list.slice(0, 4).map((c) => "<code>/" + c[0] + "</code>").join(" ");
  a.innerHTML =
    '<div class="cat-top"><h3>' + cat + '</h3><span class="cat-n">' + list.length + "</span></div>" +
    "<p>" + CATEGORY_NOTES[cat] + "</p>" +
    '<div class="cat-sample">' + sample + "</div>" +
    '<span class="cat-go">Open ' + cat + " commands <i aria-hidden=\"true\">→</i></span>";
  catGrid.appendChild(a);
});
$("cmd-total").textContent = Object.values(COMMANDS).reduce((n, l) => n + l.length, 0);
