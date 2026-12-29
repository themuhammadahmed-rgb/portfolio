"use strict";
const KEY = "portfolio-theme";

function apply(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const button = document.getElementById("theme-toggle");
  if (button) {
    button.textContent = theme === "dark" ? "\u2600" : "\u263E";
    button.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
  }
}

export function initTheme() {
  let theme = "dark";
  try {
    theme = localStorage.getItem(KEY) || "dark";
  } catch (error) {
    console.warn("Saved theme unavailable:", error.message);
  }
  apply(theme);
  const button = document.getElementById("theme-toggle");
  if (!button) return;
  button.addEventListener("click", () => {
    theme = theme === "dark" ? "light" : "dark";
    apply(theme);
    try {
      localStorage.setItem(KEY, theme);
    } catch (error) {
      console.warn("Could not save theme:", error.message);
    }
  });
}