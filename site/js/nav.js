"use strict";
const pages = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills &amp; Education" },
  { id: "projects", label: "Projects" },
  { id: "contact", label: "Contact &amp; Resume" },
  { id: "roadmap", label: "Roadmap" },
  { id: "journal", label: "Journal" },
];

const isOnePage = () => document.body.hasAttribute("data-onepage");

function addBackButton() {
  if (isOnePage()) return;
  const main = document.querySelector("main");
  if (!main || document.querySelector(".back-btn")) return;

  const backBtn = document.createElement("button");
  backBtn.type = "button";
  backBtn.className = "btn alt back-btn";
  backBtn.setAttribute("aria-label", "Go back to previous page");
  backBtn.textContent = "← Back";

  backBtn.addEventListener("click", () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = "index.html";
    }
  });

  main.prepend(backBtn);
}

export function buildHeader() {
  const header = document.querySelector("header");
  if (!header) return;
  const file = location.pathname.split("/").pop().replace(".html", "") || "index";
  const current = isOnePage() || file === "index" ? "home" : file.startsWith("case-") ? "projects" : file;
  const prefix = isOnePage() ? "" : "index.html";
  const links = pages
    .map((p) => `<a href="${prefix}#${p.id}"${p.id === current ? ' class="current" aria-current="page"' : ""}>${p.label}</a>`)
    .join("");
  header.innerHTML = `<a class="brand" href="${prefix}#home">&lt;MA /&gt;</a>
    <nav aria-label="Main">${links}</nav>
    <button class="icon-btn" id="theme-toggle" aria-label="Switch theme"></button>
    <button class="menu-btn" aria-label="Open or close the menu" aria-expanded="false">Menu</button>`;
  const menuButton = header.querySelector(".menu-btn");
  const nav = header.querySelector("nav");
  menuButton.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", open);
  });
  nav.addEventListener("click", (event) => {
    if (event.target.tagName === "A") nav.classList.remove("open");
  });

  // Automatically add Back button on subpages
  addBackButton();
}

// Highlights the menu link of the section you are looking at while you scroll.
export function initScrollSpy() {
  if (!isOnePage()) return;
  const links = [...document.querySelectorAll("header nav a")];
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        links.forEach((link) => {
          const active = link.hash === `#${entry.target.id}`;
          link.classList.toggle("current", active);
          if (active) link.setAttribute("aria-current", "page");
          else link.removeAttribute("aria-current");
        });
      }
    },
    { rootMargin: "-40% 0px -55% 0px" }
  );
  links
    .map((link) => document.getElementById(link.hash.slice(1)))
    .filter((section) => section !== null)
    .forEach((section) => observer.observe(section));
}
