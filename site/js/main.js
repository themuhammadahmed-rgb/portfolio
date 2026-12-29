"use strict";
import { buildHeader, initScrollSpy } from "./nav.js";
import { initTheme } from "./theme.js";
import { initBackToTop, startClock } from "./ui.js";
import { loadSections } from "./sections.js";
import { initProjects } from "./projects.js";
import { initContactForm } from "./form.js";

buildHeader();
initTheme();
initBackToTop();
startClock();

// On the one-page site, wait until every section is on the page before wiring it up.
const onePage = await loadSections();
initProjects();
initContactForm();
initScrollSpy();

if (onePage && location.hash) {
  const target = document.getElementById(location.hash.slice(1));
  if (target) target.scrollIntoView();
}