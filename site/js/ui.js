"use strict";
// A Promise that resolves after some time (setTimeout wrapped in a Promise).
export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function initBackToTop() {
  const button = document.createElement("button");
  button.className = "totop";
  button.setAttribute("aria-label", "Back to top");
  button.innerHTML = "&uarr;";
  document.body.appendChild(button);
  window.addEventListener("scroll", () => button.classList.toggle("show", window.scrollY > 400));
  button.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
}

export function startClock() {
  const clock = document.getElementById("clock");
  if (!clock) return;
  let timer = setInterval(tick, 1000);
  function tick() {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    clock.textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  }
  tick(); // function declarations are hoisted, so this works
  // Memory management: clear the timer when the page is left.
  window.addEventListener("pagehide", () => {
    clearInterval(timer);
    timer = null;
  });
}
