"use strict";
import { fetchRepoStats } from "./github.js";
import { AppError } from "./errors.js";
import { GITHUB_USER } from "./config.js";

class Project {
  #title; // private field (encapsulation)
  constructor({ id, title, category, summary, tags, caseStudy }) {
    this.id = id;
    this.#title = title;
    this.category = category;
    this.summary = summary;
    this.tags = tags;
    this.caseStudy = caseStudy;
  }
  get title() {
    return this.#title;
  }
  footer() {
    return "";
  }
  repoLink() {
    return "";
  }
  async loadStats() {}
  render() {
    const tags = this.tags.map((tag) => `<li>${tag}</li>`).join("");
    return `<article class="project" data-category="${this.category}">
      <div class="cover ${this.category}">${this.title}</div>
      <div class="body">
        <p>${this.summary}</p>
        <ul class="tags">${tags}</ul>
        ${this.footer()}
        <div class="links"><a href="${this.caseStudy}">Case study</a>${this.repoLink()}</div>
      </div></article>`;
  }
}

// Inheritance + polymorphism: same method names, richer behaviour.
class GitHubProject extends Project {
  constructor(data) {
    super(data);
    this.repo = data.repo;
  }
  footer() {
    return `<div class="stats" id="stats-${this.id}"><span>Loading GitHub stats...</span></div>`;
  }
  repoLink() {
    return `<a href="https://github.com/${GITHUB_USER}/${this.repo}" target="_blank" title="${this.title} on GitHub (opens in a new tab)">GitHub</a>`;
  }
  async loadStats() {
    const box = document.getElementById(`stats-${this.id}`);
    if (!box) return;
    try {
      const stats = await fetchRepoStats(this.repo);
      const updated = new Date(stats.updated).toLocaleDateString("en-GB", { month: "short", year: "numeric" });
      box.innerHTML = `<span>&#9733; ${stats.stars}</span><span>${stats.language || "n/a"}</span><span>updated ${updated}</span>`;
    } catch (error) {
      // User-friendly message for our own errors, generic one for anything unexpected.
      box.innerHTML = `<span>${error instanceof AppError ? error.userMessage() : "Stats unavailable."}</span>`;
    }
  }
}

export const projects = [
  new GitHubProject({ id: "taskflow", title: "TaskFlow", category: "mobile", repo: "TaskFlow", caseStudy: "case-taskflow.html",
    summary: "Native Android task manager with priorities, due dates, swipe-to-delete with undo and search.",
    tags: ["Kotlin", "Jetpack Compose", "Room", "MVVM"] }),
  new GitHubProject({ id: "hirebase", title: "HireBase", category: "web", repo: "HireBase", caseStudy: "case-hirebase.html",
    summary: "Full-stack recruitment platform with live job data, CRUD, JWT authentication, a dashboard and tests.",
    tags: ["React", "Node.js", "Express", "Tailwind CSS"] }),
  new Project({ id: "xaibridge", title: "Xaibridge", category: "research", caseStudy: "case-xaibridge.html",
    summary: "Competitive research to validate a SaaS idea, then a one-page landing website for it.",
    tags: ["Market research", "Canva", "Landing page"] }),
];

export function initProjects() {
  const grid = document.getElementById("project-grid");
  if (!grid) return;
  const empty = document.getElementById("empty");
  const buttons = document.querySelectorAll(".filters button");

  const draw = (category) => {
    const shown = projects.filter((p) => category === "all" || p.category === category);
    grid.innerHTML = shown.map((p) => p.render()).join("");
    if (empty) empty.hidden = shown.length > 0;
    for (const project of shown) project.loadStats();
  };

  draw("all");
  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      buttons.forEach((b) => {
        b.classList.toggle("active", b === button);
        b.setAttribute("aria-pressed", b === button);
      });
      draw(button.dataset.filter);
    });
  });
}
