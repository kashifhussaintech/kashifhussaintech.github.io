import { projects } from "./projects.js";
import { createWatch } from "./watch.js";
import { palettes, days } from "./schemes.js";

const $ = (selector) => document.querySelector(selector);
const modal = $("#terminal");
const field = $("#input");
const screen = $("#output");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const monitor = matchMedia("(min-width: 980px) and (min-height: 590px)");
const files = new Map();
let watch, current, selection;
function node(tag, content, className) {
  const item = document.createElement(tag);
  if (content !== undefined) item.textContent = content;
  if (className) item.className = className;
  return item;
}
function link(title, url) {
  const a = node("a", title);
  a.href = url;
  return a;
}
function action(title, run) {
  const item = node("button", title);
  item.addEventListener("click", run);
  return item;
}
function section(title, ...children) {
  screen.append(node("h2", title), ...children);
}
function storyBlock(li) {
  const block = node("div", undefined, "entry");
  for (const line of li.children)
    block.append(
      node(line.tagName === "H3" ? "h3" : "p", line.textContent.trim()),
    );
  return block;
}
function calendar() {
  const chart = node("div", undefined, "calendar");
  chart.setAttribute("role", "img");
  chart.setAttribute(
    "aria-label",
    days.reduce((a, b) => a + b, 0) +
      " contributions on GitHub from 1 Jan to 17 Dec 2026",
  );
  for (const [i, n] of days.entries()) {
    const cell = node("i");
    cell.title =
      new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10) + " · " + n;
    cell.style.opacity = n ? Math.min(1, 0.3 + 0.12 * n) : 0.095;
    chart.append(cell);
  }
  return chart;
}
files.set("whoami", () => {
  section(
    "Mohammad Kashif Hussain",
    node("p", $(".intro .lede").textContent.trim()),
    node(
      "p",
      "CMR College of Engineering & Technology · CGPA 8.5/10 · August 2027 (expected)",
    ),
  );
  const graph = calendar();
  screen.append(
    node("h3", "GitHub activity"),
    graph,
    node("small", graph.getAttribute("aria-label")),
    node("p"),
    link("GitHub ↗", "https://github.com/kashifhussaintech"),
    link("LinkedIn ↗", $("#linkedin").href),
  );
});
files.set("experience", () =>
  section(
    "Experience",
    ...[...document.querySelectorAll("#story .tl li")].slice(0, 2).map(storyBlock),
  ),
);
for (const card of document.querySelectorAll(".door")) {
  const title = card.querySelector("h3").textContent;
  const slug = title.toLowerCase().replaceAll(" ", "-");
  const project = projects[card.dataset.project];
  if (project) {
    card.querySelector(".links button").onclick = () => show(slug);
    files.set(slug, () => {
      section(
        project.title,
        ...project.details.map((paragraph) => node("p", paragraph)),
        node("h3", "Built with"),
        card.querySelector(".tags").cloneNode(true),
      );
      if (project.githubUrl) screen.append(link("View code", project.githubUrl));
      if (project.liveDemoUrl) screen.append(link("Live demo", project.liveDemoUrl));
    });
    continue;
  }
  files.set(slug, () => {
    const picture = card.querySelector(".art").cloneNode(true);
    const details = [...card.querySelectorAll("p")].map((p) =>
      p.cloneNode(true),
    );
    const links = [...card.querySelectorAll("a")].map((a) => a.cloneNode(true));
    section(
      title,
      picture,
      ...details,
      card.querySelector(".tags").cloneNode(true),
      ...links,
    );
  });
}
files.set("vehicle-safety", () =>
  section(
    "Smart vehicle safety · Research proposal",
    ...Array.from(document.querySelectorAll("#vehicle-safety li"), storyBlock),
  ),
);
files.set("skills", () => {
  section("Skills and training");
  for (const group of document.querySelectorAll("#proof .card")) {
    for (const title of group.querySelectorAll("h3")) {
      if (["Coding & hackathons", "Beyond code"].includes(title.textContent))
        continue;
      screen.append(
        node("h3", title.textContent),
        title.nextElementSibling.cloneNode(true),
      );
    }
  }
});
files.set("documents", () => {
  section(
    "Application documents",
    node("p", "Download a PDF or read the letter in the browser."),
    $(".downloads").cloneNode(true),
    link("Read cover letter ↗", "cover-letter.html"),
  );
});
files.set("contact", () => {
  section(
    "Contact",
    node("p", $("#contact .lede").textContent.trim()),
    ...($("#contact-email").hidden
      ? []
      : [link($("#contact-email").textContent, $("#contact-email").href)]),
    link("LinkedIn ↗", $("#linkedin").href),
    link("GitHub ↗", "https://github.com/kashifhussaintech"),
    action("Hire me ↗", () => {
      modal.close();
      $(".intro [data-open]").click();
    }),
  );
});

const schemes = {
  ember: [
    "#1a1818",
    "#8bcc9e",
    "#ecd4a3",
    "#ff7a45",
    "#90c3de",
    "#deb2df",
    "#ff7a45",
    "#f2eee8",
  ],
  ...palettes,
};
let theme = "ember";
function applyTheme(id) {
  if (!Object.hasOwn(schemes, id)) return;
  theme = id;
  const palette = schemes[id],
    root = document.documentElement;
  root.dataset.scheme = id;
  const [bg, green, gold, orange, blue, pink, accent, fg] = palette;
  const vars = { bg, green, gold, orange, blue, pink, accent, fg, ink: fg };
  for (const [key, value] of Object.entries(vars))
    root.style.setProperty("--" + key, value);
  document.querySelector('meta[name="theme-color"]').content = bg;
  try {
    localStorage.setItem("kashif.theme", id);
  } catch {}
  watch?.recolor();
}
try {
  applyTheme(localStorage.getItem("kashif.theme") || theme);
} catch {
  applyTheme(theme);
}
files.set("theme", () => {
  section(
    "Colour themes",
    node("p", "Choose a palette for the entire portfolio."),
  );
  const grid = node("div", undefined, "choices");
  for (const [id, colors] of Object.entries(schemes)) {
    const item = action(id, () => {
      applyTheme(id);
      for (const button of grid.children)
        button.setAttribute("aria-pressed", String(button === item));
    });
    item.setAttribute("aria-pressed", String(id === theme));
    for (const color of colors.slice(1, 4)) {
      const dot = node("i");
      dot.style.background = color;
      item.append(dot);
    }
    grid.append(item);
  }
  screen.append(grid);
});
files.set("help", () => {
  section(
    "Commands",
    node(
      "p",
      "Choose a file or type its name below. Commands run only inside this portfolio.",
    ),
  );
  for (const [keys, hint] of [
    ["j / k", "Move down or up the file list"],
    ["Enter", "Open the selected file"],
    [":theme", "Choose colours, or type theme paper"],
    [":projects", "Open the first project"],
    [":cv", "Find the CV, résumé and cover letter"],
    [":contact", "Reach Kashif"],
    ["Esc / :q", "Close the terminal"],
  ]) {
    const row = node("p");
    row.append(node("kbd", keys), "  " + hint);
    screen.append(row);
  }
});
const keys = [...files.keys()];
const list = $(".file-list");
for (const [i, key] of keys.entries()) {
  const button = action(key === "fake-news-detection" ? "fake-news" : key, () =>
    openFile(key),
  );
  button.prepend(node("span", String(i + 1).padStart(2, "0")));
  list.append(button);
}
function select(i) {
  selection = (i + keys.length) % keys.length;
  [...list.children].forEach((btn, index) =>
    btn.classList.toggle("pointed", selection === index),
  );
  list.children[selection].scrollIntoView({
    block: "nearest",
    inline: "nearest",
  });
}
function openFile(key) {
  if (!files.has(key)) return;
  current = key;
  screen.replaceChildren();
  files.get(key)();
  $(".path").textContent = "~/portfolio/" + key + ".md";
  $(".filename").textContent = key + ".md";
  [...list.children].forEach((btn, i) =>
    btn.setAttribute("aria-current", String(keys[i] === key)),
  );
  select(keys.indexOf(key));
  $(".file-pane").scrollTop = 0;
  watch?.setText(screen.textContent);
}
function visual() {
  watch?.destroy();
  watch = null;
  if (!modal.open || motion.matches || !monitor.matches) return;
  watch = createWatch({
    layer: $(".overlay"),
    deskHost: $(".desk"),
    eyeHost: $(".eye-host"),
  });
  watch.setText(screen.textContent);
}
function show(key = "whoami") {
  if (!modal.open) modal.showModal();
  field.value = "";
  $(".quit").focus({ preventScroll: true });
  openFile(key);
  visual();
}
$(".launch").onclick = () => show();
$(".theme-launch").onclick = () => show("theme");
$(".themes").onclick = () => openFile("theme");
$(".quit").onclick = () => modal.close();
modal.onclose = () => {
  visual();
  if (location.hash === "#terminal")
    history.replaceState(null, "", location.pathname + location.search);
  field.value = "";
};
modal.addEventListener("click", (e) => {
  if (e.target === modal || e.target.closest('a[href^="#"]')) modal.close();
});
for (const condition of [motion, monitor])
  condition.addEventListener("change", visual);
$("#command").onsubmit = (e) => {
  e.preventDefault();
  const raw = field.value.trim().toLowerCase().replace(/^:/, "");
  const [word, option] = raw.split(/\s+/);
  field.value = "";
  if (["q", "quit", "exit"].includes(word)) {
    modal.close();
    return;
  }
  if (word === "theme" && option && Object.hasOwn(schemes, option))
    applyTheme(option);
  const aliases = {
    "fake-news": "fake-news-detection",
    cv: "documents",
    resume: "documents",
    projects: "polygen",
    ls: "help",
    about: "whoami",
    stack: "skills",
    work: "experience",
  };
  const target = Object.hasOwn(aliases, word) ? aliases[word] : word;
  if (files.has(target)) openFile(target);
  else if (!word) openFile(keys[selection]);
  else {
    openFile("help");
    screen.prepend(node("p", "Unknown command. Try a file name or help."));
  }
  field.blur();
  $(".file-pane").focus({ preventScroll: true });
};
field.onfocus = () => ($(".modebar b").textContent = "INSERT");
field.onblur = () => ($(".modebar b").textContent = "NORMAL");
field.addEventListener("input", () => field.setCustomValidity(""));
document.addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return;
  if (modal.open) watch?.pressKey(e.code, e.shiftKey);
  if (e.target.matches("textarea,input,[contenteditable]") || $("#modal").open)
    return;
  if (!modal.open) {
    if (e.key === "Enter" && e.target === document.body) {
      e.preventDefault();
      show();
    }
    if (e.key === ":") {
      e.preventDefault();
      show();
      field.focus();
    }
    return;
  }
  if (e.key === ":") {
    e.preventDefault();
    field.focus();
  } else if (
    ["j", "k"].includes(e.key) ||
    (["ArrowUp", "ArrowDown"].includes(e.key) &&
      !e.target.closest(".file-pane"))
  ) {
    e.preventDefault();
    select(selection + (["j", "ArrowDown"].includes(e.key) ? 1 : -1));
    list.children[selection].focus({ preventScroll: true });
  } else if (e.key === "Enter" && !e.target.closest("a,button")) {
    e.preventDefault();
    openFile(keys[selection]);
  }
});
// Render the code wall from public project names and the same portfolio skills.
const wall = $(".code-wall");
const samples = [
  "from fastapi import FastAPI",
  "import numpy as np",
  "from playwright.sync_api import Page",
  "app = FastAPI()",
  ...keys.map((k) => "open('" + k + ".md')"),
  "def validate_mesh(asset):",
  "    return asset.bounds",
  "@app.get('/projects')",
  "def projects():",
  "    return portfolio.projects",
];
for (let i = 0; i < 40; i++)
  wall.append(
    node(
      "span",
      String(i + 1).padStart(2, "0") +
        "   " +
        samples[i % samples.length] +
        "    " +
        samples[(i + 7) % samples.length] +
        "\n",
    ),
  );
$(".toolstrip").hidden = false;

function openFromLink() {
  if (location.hash === "#terminal" && !modal.open) show();
}
window.addEventListener("hashchange", openFromLink);
openFromLink();
