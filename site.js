"use strict";

// Publish only contact details the studio has approved for public use.
// Use international digits without "+" for whatsapp. Leave both fields blank
// to let visitors save, copy or share their own brief without sending it to us.
const contact = { whatsapp: "", email: "" };

const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => Array.from(parent.querySelectorAll(selector));
const header = $("header");
const menu = $(".menu");
const nav = $("#nav");
const rooms = $$(".rooms picture");
const steps = $$(".steps button");
const viewer = $("#detail");
const planner = $("#planner");
const form = $("#plan");
const sections = $$("nav a").map(link => $(link.hash));
const pieces = $$(".piece");
const screens = $$(".screen");
let room = 0;
let detail = 0;
let stage = 0;
let language = "tr";
const t = (tr, en) => language === "en" ? en : tr;

// Save the authored Turkish strings once. Text values are always inserted as text.
const strings = [];
for (const [key, attribute] of [["en",null],["aria","aria-label"],["alt","alt"],["placeholder","placeholder"]]) {
  for (const node of $$("[data-" + key + "]")) {
    strings.push({ node, attribute, tr: attribute ? node.getAttribute(attribute) : node.textContent, en: node.dataset[key] });
  }
}
const pageTitle = document.title;
const description = $('meta[name="description"]');
const originalDescription = description.content;
function initialLanguage() {
  const chosen = new URL(location.href).searchParams.get("lang");
  if (["en","tr"].includes(chosen)) return chosen;
  try { return localStorage.getItem("ince.language") === "en" ? "en" : "tr"; }
  catch { return "tr"; }
}
function changeLanguage(next, persist = true) {
  language = next;
  document.documentElement.lang = next;
  document.title = t(pageTitle, "İnce Ev | Home Renovation and Interior Design in Adana");
  description.content = t(originalDescription, "Turnkey home, kitchen and bathroom renovations in Adana. Explore our material choices, workmanship checks and handover process.");
  for (const item of strings) {
    if (item.attribute) item.node.setAttribute(item.attribute, item[next]);
    else item.node.textContent = item[next];
  }
  $$("[data-lang]").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.lang === language)));
  if (persist) {
    try { localStorage.setItem("ince.language", next); } catch { /* Private browsing can disable storage. */ }
    try {
      const url = new URL(location.href);
      url.searchParams.set("lang", next);
      history.replaceState(null, "", url);
    } catch { /* Opening from disk can restrict history changes. */ }
  }
  showRoom(room);
  if (viewer.open) showDetail(detail);
  if (planner.open) showStage(stage, false);
}
$$("[data-lang]").forEach(button => button.addEventListener("click", () => changeLanguage(button.dataset.lang)));

// Persistent navigation and the compact menu
function toggleMenu(isOpen) {
  header.classList.toggle("open", isOpen);
  menu.setAttribute("aria-expanded", String(isOpen));
  if (isOpen) $("a", nav).focus({preventScroll:true});
}
menu.addEventListener("click", () => toggleMenu(!header.classList.contains("open")));
header.addEventListener("click", event => {
  if (event.target.closest("a")) toggleMenu(false);
});
document.addEventListener("click", event => {
  if (header.classList.contains("open") && !header.contains(event.target)) toggleMenu(false);
});
document.addEventListener("focusin", event => {
  if (header.classList.contains("open") && !header.contains(event.target)) toggleMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && header.classList.contains("open")) {
    toggleMenu(false);
    menu.focus();
  }
});
matchMedia("(min-width:901px)").addEventListener("change", () => toggleMenu(false));
const links = $$("nav a");
function updateHeader() {
  header.classList.toggle("solid", scrollY > 42);
  sections.forEach((section, i) => {
    const bounds = section.getBoundingClientRect();
    if (bounds.top <= 150 && bounds.bottom > 150) links[i].setAttribute("aria-current", "location");
    else links[i].removeAttribute("aria-current");
  });
}
addEventListener("scroll", updateHeader, {passive:true});
addEventListener("pageshow", updateHeader);
updateHeader();

// Room gallery. Manual navigation keeps the first concept on screen until requested.
function showRoom(index) {
  room = (index + rooms.length) % rooms.length;
  rooms.forEach((picture, i) => {
    picture.classList.toggle("active", i === room);
    picture.setAttribute("aria-hidden", String(i !== room));
    steps[i].setAttribute("aria-pressed", String(i === room));
  });
  $("#slide-index").textContent = String(room + 1).padStart(2, "0");
  $("#room-name").textContent = steps[room].getAttribute("aria-label");
}
$("#previous").onclick = () => showRoom(room - 1);
$("#next").onclick = () => showRoom(room + 1);
steps.forEach((button, i) => button.onclick = () => showRoom(i));
$(".hero").addEventListener("keydown", e => {
  if (!["ArrowLeft","ArrowRight"].includes(e.key)) return;
  e.preventDefault();
  showRoom(room + (e.key === "ArrowLeft" ? -1 : 1));
  if (steps.includes(e.target)) steps[room].focus();
});
let touchOrigin;
$(".hero").addEventListener("touchstart", e => {
  touchOrigin = e.touches.length === 1 ? e.touches[0] : null;
}, {passive:true});
$(".hero").addEventListener("touchend", e => {
  if (!touchOrigin || !e.changedTouches.length) return;
  const dx = e.changedTouches[0].clientX - touchOrigin.clientX;
  const dy = e.changedTouches[0].clientY - touchOrigin.clientY;
  if (Math.abs(dx) > 50 && Math.abs(dx) > 1.7 * Math.abs(dy)) showRoom(room + (dx > 0 ? -1 : 1));
  touchOrigin = null;
}, {passive:true});

// The detail viewer pairs a close-up with concrete acceptance checks.
const checks = [
  [
    ["Bir kapının alt köşesinde üç iş buluşur. Parkenin, süpürgeliğin ve kasanın birbirine nasıl oturduğuna bakıyoruz.",
     "Three trades meet at the foot of a doorway. We look at how the flooring, skirting and frame fit together."],
    ["Kesimlerde kıymık veya kırık var mı?", "Are the cuts free of chips and splinters?"],
    ["Süpürgelik kasayla temiz bir şekilde birleşiyor mu?", "Does the skirting meet the frame cleanly?"],
    ["Kapı zemine sürtmeden açılıyor mu?", "Does the door clear the floor as it swings?"]
  ], [
    ["Bir mutfağı her gün kullanırken kapakların hizası kadar çekmecelerin nasıl kapandığını da fark edersiniz.",
     "You notice a drawer that catches every morning just as much as a crooked handle. We check both."],
    ["Ray ve menteşeler onaylanan model mi?", "Do the runners and hinges match the agreed models?"],
    ["Kulplar hizada, kapak aralıkları eşit mi?", "Are the handles aligned and the gaps even?"],
    ["Her çekmece takılmadan açılıp kapanıyor mu?", "Does every drawer open and close smoothly?"]
  ], [
    ["Banyoda bazı detayları iş bittiğinde göremezsiniz. Tesisatı seramik döşenmeden önce, armatürleri ise montajdan sonra kontrol ediyoruz.",
     "Some of the most important details disappear behind the tiles. We check the pipework before tiling and the fixtures after fitting."],
    ["Tesisatın geçtiği yerler fotoğraflandı mı?", "Were the pipe routes photographed?"],
    ["Seramik kesimleri ve derz çizgileri düzgün mü?", "Are the tile cuts clean and the grout lines even?"],
    ["Armatür ve gider bağlantılarında sızıntı var mı?", "Have the tap and drain connections been checked for leaks?"]
  ]
];
function showDetail(index) {
  detail = (index + pieces.length) % pieces.length;
  const art = $("img", pieces[detail]);
  $(".detail-photo").src = art.src;
  $(".detail-photo").alt = art.alt;
  $("#detail-title").textContent = $(".piece-title", pieces[detail]).textContent;
  $("#detail-description").textContent = t(...checks[detail][0]);
  $("#detail-checks").replaceChildren(...checks[detail].slice(1).map(row => {
    const li = document.createElement("li");
    li.textContent = t(...row);
    return li;
  }));
  viewer.scrollTop = 0;
}
pieces.forEach((button, i) => button.onclick = () => {
  showDetail(i);
  viewer.showModal();
});
$("#next-detail").onclick = () => showDetail(detail + 1);
viewer.addEventListener("keydown", e => {
  if (e.key === "ArrowRight") showDetail(detail + 1);
  if (e.key === "ArrowLeft") showDetail(detail - 1);
});
for (const dialog of [viewer, planner]) {
  $(".dismiss", dialog).onclick = () => dialog.close();
  dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
}

// Project brief. The only persisted data on this site is the language preference.
const inputs = $$('input[name="room"]', form);
const selectedRooms = () => inputs.filter(input => input.checked);
for (const input of inputs) {
  input.onchange = () => {
    $("#choose-warning").hidden = true;
    if (input.checked) {
      if (input.value === "whole") inputs.slice(1).forEach(other => other.checked = false);
      else inputs[0].checked = false;
    }
  };
}
function makeBrief() {
  const data = new FormData(form);
  const district = data.get("district").trim();
  const area = data.get("area");
  const line = (label, value) => label + " · " + value;
  const parts = [
    t("İnce Ev | Tadilat projem", "İnce Ev | My renovation brief"),
    "",
    line(t("Konum", "Location"), [district,"Adana"].filter(Boolean).join(", ")),
    line(t("Kapsam", "Scope"), selectedRooms().map(input => input.nextElementSibling.textContent).join(", ")),
    area ? line(t("Alan","Area"), area + " m²") : null,
    line(t("Başlangıç", "Preferred start"), form.elements.start.selectedOptions[0].textContent),
    data.has("remote") ? t("Tadilatı Adana dışından takip edeceğim.", "I’ll be managing the renovation from outside Adana.") : null,
    data.get("notes").trim() ? "\n" + data.get("notes").trim() : null
  ];
  const brief = parts.filter(part => part !== null).join("\n");
  $("#summary").textContent = brief;
  $("#copy-status").textContent = "";
  const send = $("#send");
  const phone = contact.whatsapp.replace(/\D/g, "");
  send.hidden = !(phone || contact.email);
  if (phone) {
    send.textContent = t("WhatsApp’ta aç", "Open WhatsApp");
    send.href = "https://wa.me/" + phone + "?text=" + encodeURIComponent(brief);
  } else if (contact.email) {
    send.textContent = t("E-posta oluştur", "Draft email");
    send.href = "mailto:" + contact.email + "?subject=" + encodeURIComponent(parts[0]) + "&body=" + encodeURIComponent(brief);
  }
  $("#share").hidden = typeof navigator.share !== "function" || !send.hidden;
}
function showStage(index, focus = true) {
  stage = index;
  screens.forEach((screen, i) => screen.hidden = i !== stage);
  $$(".timeline i").forEach((el, i) => el.classList.toggle("filled", i <= stage));
  $(".form-progress").textContent = t("Adım ", "Step ") + (stage + 1) + " / 3";
  $("#plan-title").textContent = [
    t("Nereyi yenilemek istersiniz?", "Which rooms need work?"),
    t("Biraz daha ayrıntı", "A few more details"),
    t("Proje özetiniz", "Your project brief")
  ][stage];
  $("#advance").textContent = stage === 0 ? t("Devam et","Continue") : t("Özeti hazırla","Create brief");
  $("#advance").hidden = stage === 2;
  $("#back").hidden = stage === 0;
  $("#finish").hidden = stage !== 2;
  $(".info", form).querySelectorAll("input,textarea,select").forEach(node => node.disabled = stage === 0);
  if (stage === 2) makeBrief();
  if (focus) {
    planner.scrollTop = 0;
    $("#plan-title").focus({preventScroll:true});
  }
}
$$("[data-brief]").forEach(button => {
  button.setAttribute("aria-haspopup","dialog");
  button.onclick = () => {
    if (header.classList.contains("open")) {
      toggleMenu(false);
      menu.focus({preventScroll:true});
    }
    planner.showModal();
    showStage(stage);
  };
});
form.addEventListener("submit", e => {
  e.preventDefault();
  if (!selectedRooms().length) {
    $("#choose-warning").hidden = false;
    inputs[0].focus();
    return;
  }
  if (stage < 2) showStage(stage + 1);
});
$("#back").onclick = () => showStage(stage - 1);
$("#finish").onclick = () => {
  planner.close();
  form.reset();
  stage = 0;
};
$("#copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText($("#summary").textContent);
    $("#copy-status").textContent = t("Özet kopyalandı.", "Brief copied.");
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren($("#summary"));
    $("#copy-status").textContent = t("Özet seçildi. Cihazınızdaki kopyalama komutunu kullanın.", "The brief is selected. Use your device’s Copy command.");
  }
};
$("#share").onclick = async () => {
  try { await navigator.share({text: $("#summary").textContent}); }
  catch(error) {
    if (error.name !== "AbortError") $("#copy-status").textContent = t("Paylaşım açılamadı. Özeti kopyalayabilirsiniz.", "Sharing is unavailable here. You can copy the brief.");
  }
};
$("#download").onclick = () => {
  const url = URL.createObjectURL(new Blob(["\uFEFF", $("#summary").textContent], {type:"text/plain;charset=utf-8"}));
  const link = document.createElement("a");
  link.href = url;
  link.download = "ince-ev-" + t("proje-ozeti", "project-brief") + ".txt";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
};
changeLanguage(initialLanguage(), false);
