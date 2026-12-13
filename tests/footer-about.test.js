import { test } from "node:test";
import assert from "node:assert/strict";
import { Window } from "happy-dom";
import { mount } from "../src/theme.js";
import { createSyntheticSdk } from "../dev/synthetic-sdk.js";

function fixture(t, setup = () => {}) {
  const window = new Window({ url: "https://template.test/" });
  const root = window.document.createElement("div");
  window.document.body.append(root);
  const mock = createSyntheticSdk();
  setup(mock);
  mock.emit();
  const app = mount({ root, sdk: mock.sdk, appearance: { settings: {} } });
  t.after(async () => {
    app.unmount();
    await window.happyDOM.abort();
  });
  const extension = () =>
    mock.sdk.host
      .listActions()
      .find((action) => action.actionId === "extension");
  return { root, mock, extension, footer: root.querySelector(".vlt-footer") };
}
const visible = (nodes) => [...nodes].filter((node) => !node.hidden);

// The theme replaces the official footer, so it carries what that showed.
test("the footer shows the 2FA version and the project links", (t) => {
  const { footer } = fixture(t);
  assert.equal(footer.hidden, false);
  assert.equal(footer.querySelector(".vlt-version").textContent, "2FA v1.13.1");
  assert.equal(footer.querySelector(".vlt-update").hidden, true);
  const links = visible(footer.querySelectorAll("a.vlt-link"));
  assert.deepEqual(
    links.map((link) => [link.textContent, link.getAttribute("href")]),
    [
      ["Documentation", "https://github.com/wuzf/2fa/blob/main/README.md"],
      ["Report an issue", "https://github.com/wuzf/2fa/issues"],
      ["Source code", "https://github.com/wuzf/2fa"],
    ],
  );
  for (const link of links) {
    assert.equal(link.target, "_blank");
    assert.equal(link.rel, "noopener noreferrer");
  }
});

test("the browser extension opens the host's page and focus comes back to it", (t) => {
  const { root, mock } = fixture(t);
  root.querySelector('[data-action="route"]').click();
  assert.equal(
    root.querySelectorAll('button[data-value="extension"]').length,
    1,
  );
  const button = root.querySelector('.vlt-menu button[data-value="extension"]');
  assert.equal(button.textContent, "Browser extension");
  button.click();
  const opened = mock.calls
    .filter((call) => call.method === "host.open")
    .at(-1);
  assert.deepEqual(opened.value.request, { kind: "extension" });
  assert.ok(opened.value.options.returnFocus === button);
});

test("while the host blocks the extension page the entry stays, disabled", (t) => {
  const { footer, root, mock, extension } = fixture(t);
  const button = root.querySelector('.vlt-menu button[data-value="extension"]');
  Object.assign(extension(), {
    enabled: false,
    reason: "authentication-required",
  });
  mock.emit();
  assert.equal(button.hidden, false);
  assert.equal(button.disabled, true);
  assert.equal(button.querySelector("small").textContent, "Sign in");
  assert.equal(
    visible(footer.querySelector(".vlt-footer-links").children).length,
    3,
  );
  Object.assign(extension(), { enabled: true, reason: null });
  mock.emit();
  assert.equal(button.disabled, false);
  assert.equal(button.querySelector("small").hidden, true);
});

test("a newer release shows a link to it, and goes when there is none", (t) => {
  const { footer, mock } = fixture(t);
  mock.state.host.about = {
    ...mock.state.host.about,
    latestVersion: "1.14.0",
    upToDate: false,
  };
  mock.emit();
  const update = footer.querySelector(".vlt-update");
  assert.equal(update.hidden, false);
  assert.equal(update.textContent, "🆕 New version available: v1.14.0");
  assert.equal(
    update.getAttribute("href"),
    "https://github.com/wuzf/2fa/releases/latest",
  );
  mock.state.host.about = { ...mock.state.host.about, latestVersion: null };
  mock.emit();
  assert.equal(update.hidden, true);
});

test("a link the host does not provide is left out", (t) => {
  const { footer, mock } = fixture(t);
  const { source: _source, ...links } = mock.state.host.about.links;
  mock.state.host.about = { ...mock.state.host.about, links };
  mock.emit();
  const shown = visible(footer.querySelectorAll("a.vlt-link")).map(
    (link) => link.textContent,
  );
  assert.deepEqual(shown, ["Documentation", "Report an issue"]);
});

test("a host without version data shows no footer", (t) => {
  const { footer } = fixture(t, (mock) => {
    mock.state.host.about = null;
  });
  assert.equal(footer.hidden, true);
});

// CSS rules with their bodies and the at-rules around them, from plain text.
test("project controls keep localized names and accessible graphics", (t) => {
  const { footer } = fixture(t);
  const links = footer.querySelectorAll(".vlt-footer-links .vlt-link");
  assert.equal(links.length, 3);
  for (const node of links) {
    assert.equal(node.getAttribute("aria-label"), node.textContent);
    assert.equal(node.title, node.textContent);
    assert.equal(node.querySelector("svg").getAttribute("aria-hidden"), "true");
  }
});

test("the roster has no project bar and Manage contains all project actions once", (t) => {
  const { root, footer } = fixture(t);
  const page = footer.closest(".vlt-page");
  assert.ok(page.hidden);
  root.querySelector('[data-action="route"]').click();
  assert.ok(!page.hidden);
  assert.equal(page.querySelectorAll('[data-value="extension"]').length, 1);
  assert.equal(footer.querySelectorAll(".vlt-footer-links a").length, 3);
});
