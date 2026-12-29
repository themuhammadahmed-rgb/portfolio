"use strict";
import { FORM_ENDPOINT, FORM_ACCESS_KEY } from "./config.js";
import { ValidationError, NetworkError } from "./errors.js";
import { wait } from "./ui.js";

const isLive = Boolean(FORM_ACCESS_KEY);
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// An object whose methods are the validation rules.
const rules = {
  name(value) { return value.trim().length >= 2 ? "" : "Please enter your name."; },
  email(value) { return emailPattern.test(value.trim()) ? "" : "Please enter a valid email address, such as name@example.com."; },
  subject(value) { return value.trim().length >= 3 ? "" : "Please enter a subject."; },
  message(value) { return value.trim().length >= 10 ? "" : "Please write a message of at least 10 characters."; },
};

function checkField(field) {
  const problem = rules[field.name](field.value);
  field.classList.toggle("invalid", problem !== "");
  field.setAttribute("aria-invalid", problem !== "");
  field.parentNode.querySelector(".err").textContent = problem;
  return problem === "";
}

function validateAll(form) {
  let firstBad = null;
  for (const field of form.querySelectorAll("input, textarea")) {
    if (!checkField(field) && firstBad === null) firstBad = field;
  }
  if (firstBad) throw new ValidationError("Please fix the highlighted fields. What you typed is kept.", firstBad);
}

// Sends the message to Web3Forms, which emails it to the inbox the access key belongs to.
async function send(form) {
  const data = new FormData(form);
  data.append("access_key", FORM_ACCESS_KEY);
  data.append("from_name", "Portfolio contact form");
  let response;
  try {
    response = await fetch(FORM_ENDPOINT, { method: "POST", body: data, headers: { Accept: "application/json" } });
  } catch (error) {
    throw new NetworkError("Network problem: the message was not sent. Please email me directly.");
  }
  let result = {};
  try {
    result = await response.json();
  } catch (error) {
    console.warn("The form service did not return JSON:", error.message);
  }
  if (!response.ok || result.success === false) {
    throw new NetworkError("Sorry, the message could not be sent. Please email me directly.");
  }
}

export function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;
  const status = document.getElementById("form-status");
  const show = (text, kind) => {
    status.textContent = text;
    status.className = kind;
  };
  form.querySelectorAll("input, textarea").forEach((field) => {
    field.addEventListener("blur", () => checkField(field));
    field.addEventListener("input", () => { if (field.classList.contains("invalid")) checkField(field); });
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      validateAll(form);
      if (!isLive) {
        show("Demonstration only: your message was NOT sent. Please email me directly.", "bad");
        return;
      }
      show("Sending...", "");
      await send(form);
      show("Thank you! Your message was sent.", "ok");
      form.reset();
      await wait(6000);
      show("", "");
    } catch (error) {
      if (error instanceof ValidationError) {
        show(error.message, "bad");
        error.field.focus();
      } else if (error instanceof NetworkError) {
        show(error.message, "bad");
      } else {
        console.error(error);
        show("Something went wrong. Please email me directly.", "bad");
      }
    }
  });
}