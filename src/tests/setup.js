import '@testing-library/jest-dom/vitest';

// jsdom lacks the native dialog methods. Chromium smoke tests exercise focus and Escape.
HTMLDialogElement.prototype.showModal ??= function () {
  this.open = true;
};
HTMLDialogElement.prototype.close ??= function () {
  this.open = false;
};
