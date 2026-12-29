"use strict";
import { GITHUB_USER } from "./config.js";
import { GitHubError, NetworkError } from "./errors.js";

// Fetch public repository stats from the GitHub API (cached for the browser session).
export async function fetchRepoStats(repo) {
  const key = `gh:${GITHUB_USER}/${repo}`;
  const cached = sessionStorage.getItem(key);
  if (cached) return JSON.parse(cached);

  let response;
  try {
    response = await fetch(`https://api.github.com/repos/${GITHUB_USER}/${repo}`);
  } catch (error) {
    throw new NetworkError("Could not reach GitHub. Stats are unavailable right now.");
  }
  if (!response.ok) {
    let message;
    switch (response.status) {
      case 403:
      case 429:
        message = "request limit reached, please try again later.";
        break;
      case 404:
        message = "repository not found.";
        break;
      default:
        message = `unexpected response (${response.status}).`;
    }
    throw new GitHubError(message, response.status);
  }
  const data = await response.json();
  const stats = { stars: Number(data.stargazers_count), language: data.language, updated: data.pushed_at };
  sessionStorage.setItem(key, JSON.stringify(stats));
  return stats;
}
