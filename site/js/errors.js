"use strict";
// Custom error classes: User errors (bad input) vs system errors (network, GitHub).
export class AppError extends Error {
  constructor(message) {
    super(message);
    this.name = this.constructor.name;
  }
  userMessage() {
    return this.message;
  }
}
export class ValidationError extends AppError {
  constructor(message, field) {
    super(message);
    this.field = field;
  }
}
export class NetworkError extends AppError {}
export class GitHubError extends AppError {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
  // Polymorphism: same method name, different behaviour.
  userMessage() {
    return `GitHub: ${this.message}`;
  }
}
