/* ===== EDIT THESE THREE LINES ===== */
const BOT_NAME    = "Zavio";
const CLIENT_ID   = "1274984669200384031";                   // Developer Portal > General Information > Application ID
const SUPPORT_URL = "https://discord.gg/UeNe432jZd";
/* ================================== */

const INVITE_URL =
  "https://discord.com/oauth2/authorize?client_id=" + CLIENT_ID +
  "&permissions=3476480&scope=bot%20applications.commands";

const $ = (id) => document.getElementById(id);
const all = (sel) => document.querySelectorAll(sel);

/* Wires the name and the links on every page. */
const pageTitle = document.documentElement.dataset.title;
document.title = pageTitle ? pageTitle + " · " + BOT_NAME : BOT_NAME + " Music";
all(".bot-name").forEach((el) => (el.textContent = BOT_NAME));
all(".invite-link").forEach((el) => (el.href = INVITE_URL));
all(".support-link").forEach((el) => (el.href = SUPPORT_URL));
if ($("year")) $("year").textContent = new Date().getFullYear();
