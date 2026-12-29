"use strict";
import { NetworkError } from "./errors.js";

// The order of these sections is the order of the page. Move a line to move a section.
const SECTIONS = [
  { id: "about", file: "about.html" },
  { id: "skills", file: "skills.html" },
  { id: "projects", file: "projects.html" },
  { id: "contact", file: "contact.html" },
  { id: "roadmap", file: "roadmap.html" },
  { id: "journal", file: "journal.html" },
];

// Downloads one page and returns the <main> element from it.
async function fetchMain(file) {
  let response;
  try {
    response = await fetch(file);
  } catch (error) {
    throw new NetworkError(`Could not load ${file}.`);
  }
  if (!response.ok) throw new NetworkError(`${file} returned ${response.status}.`);
  const doc = new DOMParser().parseFromString(await response.text(), "text/html");
  const main = doc.querySelector("main");
  if (!main) throw new NetworkError(`${file} has no main content.`);
  return main;
}

function failedSection(id, file, error) {
  const section = document.createElement("section");
  section.id = id;
  section.innerHTML = `<p class="note">This section could not be loaded (${error.message}). <a href="${file}">Open it on its own page</a>.</p>`;
  return section;
}

// Fills the page with the sections, in order. Returns true when this is the one-page site.
export async function loadSections() {
  const main = document.querySelector("main");
  if (!main || !document.body.hasAttribute("data-onepage")) return false;
  const results = await Promise.allSettled(SECTIONS.map((s) => fetchMain(s.file)));
  results.forEach((result, index) => {
    const { id, file } = SECTIONS[index];
    if (result.status === "rejected") {
      main.appendChild(failedSection(id, file, result.reason));
      return;
    }
    [...result.value.children].forEach((node, position) => {
      const copy = document.importNode(node, true);
      if (position === 0) copy.id = id;
      // Each page had its own h1; on one page they become level-2 headings for screen readers.
      copy.querySelectorAll("h1").forEach((h) => {
        h.setAttribute("role", "heading");
        h.setAttribute("aria-level", "2");
      });
      main.appendChild(copy);
    });
  });
  return true;
}