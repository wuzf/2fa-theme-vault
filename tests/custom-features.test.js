import { test } from "node:test";
import assert from "node:assert/strict";
import { Window } from "happy-dom";
import { mount } from "../src/theme.js";
import { hostAppearance } from "../src/hostAppearance.js";
import { createSyntheticSdk } from "../dev/synthetic-sdk.js";

function fixture(t, settings = {}, setup = () => {}) {
  const window = new Window({ url: "https://vault.test/" });
  const root = window.document.createElement("div");
  window.document.body.append(root);
  const mock = createSyntheticSdk();
  setup(mock.state, mock);
  mock.emit();
  const app = mount({
    root,
    sdk: mock.sdk,
    appearance: { settings },
  });
  t.after(async () => {
    app.unmount();
    await window.happyDOM.abort();
  });
  return {
    window,
    root,
    mock,
    app,
    $: (selector) => root.querySelector(selector),
  };
}

test("the workspace heading follows the host language", async (t) => {
  const { $, mock } = fixture(t);
  for (const [language, shortName] of [
    ["zh-CN", "工作台"],
    ["zh-TW", "工作台"],
    ["en", "Workspace"],
  ]) {
    await mock.sdk.preferences.set({ language });
    assert.equal($(".vlt-badge").textContent, shortName);
    assert.equal($(".vlt-brand-wrap").title, "2FA " + shortName);
  }
});

test("applies accent, inspector and density settings on mount and via update()", (t) => {
  const { $, app, mock } = fixture(t);
  const surface = $(".vlt-theme");
  const inspector = $(".vlt-inspector");
  assert.equal(surface.dataset.accent, "cobalt");
  assert.equal(surface.dataset.inspector, "true");
  assert.equal(surface.dataset.density, "comfortable");
  assert.equal(inspector.hidden, false);
  assert.equal(mock.appearances.at(-1).accent, "#1557d0");

  app.update({
    settings: { accent: "navy", inspector: false, density: "compact" },
  });
  assert.equal(surface.dataset.accent, "navy");
  assert.equal(surface.dataset.inspector, "false");
  assert.equal(surface.dataset.density, "compact");
  assert.equal(inspector.hidden, true);
  assert.equal(mock.appearances.at(-1).accent, "#1e3a5f");

  app.update({
    settings: { accent: "teal", inspector: true, density: "comfortable" },
  });
  assert.equal(surface.dataset.accent, "teal");
  assert.equal(surface.dataset.inspector, "true");
  assert.equal(inspector.hidden, false);
  assert.equal(mock.appearances.at(-1).accent, "#0e6973");

  app.update({ settings: { accent: "invalid" } });
  assert.equal(surface.dataset.accent, "cobalt");
  assert.equal(
    mock.appearances.at(-1).accent,
    hostAppearance({ accent: "cobalt" }, false).accent,
  );
});

test("3-pane master-detail selects first result by default, switches selection, copies and triggers actions", (t) => {
  const { $, mock } = fixture(t);
  const inspector = $(".vlt-inspector");
  const firstId = $(".vlt-list [data-account]").dataset.account;
  assert.equal(inspector.getAttribute("data-inspector-account"), firstId);
  assert.equal($(`[data-account="${firstId}"]`).dataset.selected, "true");
  // Ensure inspector does NOT carry data-account so card selectors remain unambiguous
  assert.equal(inspector.hasAttribute("data-account"), false);

  // Select GitHub card via identity area
  $('[data-account="github"] [data-action="select"]').click();
  assert.equal(inspector.getAttribute("data-inspector-account"), "github");
  assert.equal($('[data-account="github"]').dataset.selected, "true");
  assert.equal($(".vlt-inspector-service").textContent, "GitHub");

  // Copy current and next codes from inspector
  $('[data-action="inspector-copy"]').click();
  assert.deepEqual(mock.calls.at(-1), {
    method: "otp.copy",
    value: { accountId: "github", slot: "current", value: "014206" },
  });
  $('[data-action="inspector-next"]').click();
  assert.deepEqual(mock.calls.at(-1), {
    method: "otp.copy",
    value: { accountId: "github", slot: "next", value: "723021" },
  });

  // Inspector direct actions (URI, Link, QR, Edit, Delete)
  $('[data-action="inspector-uri"]').click();
  assert.deepEqual(mock.calls.at(-1), {
    method: "accounts.copyURI",
    value: { id: "github", generation: 1 },
  });
  $('[data-action="inspector-link"]').click();
  assert.deepEqual(mock.calls.at(-1), {
    method: "accounts.copyShareLink",
    value: { id: "github", generation: 1 },
  });
  $('[data-action="inspector-edit"]').click();
  assert.deepEqual(mock.calls.at(-1).value.request, {
    kind: "account-edit",
    account: { id: "github", generation: 1 },
  });
});

test("left vault rail filters services and inspector hides when filtered out, on Manage page, or signed out", (t) => {
  const { $, root, mock } = fixture(t);
  const inspector = $(".vlt-inspector");
  const railItems = [...root.querySelectorAll(".vlt-rail-nav .vlt-rail-item")];
  assert.equal(railItems.length, 7);

  // Select github, then filter to Google: selection automatically moves to Google
  $('[data-account="github"] [data-action="select"]').click();
  assert.equal(inspector.getAttribute("data-inspector-account"), "github");
  const googleRail = railItems.find((btn) => btn.dataset.value === "Google");
  googleRail.click();
  assert.equal(mock.sdk.getSnapshot().library.view.serviceFilter, "Google");
  assert.equal(inspector.getAttribute("data-inspector-account"), "google");

  // Empty search hides inspector
  mock.sdk.view.setQuery("no-match-xyz");
  assert.equal(inspector.hidden, true);
  mock.sdk.view.setQuery("");
  mock.sdk.view.setServiceFilter(null);
  assert.equal(inspector.hidden, false);

  // Opening Manage page hides inspector
  $('[data-action="route"]').click();
  assert.equal(inspector.hidden, true);
  $('[data-action="route"]').click();
  assert.equal(inspector.hidden, false);

  // Signing out hides rail and inspector
  mock.state.session.state = "logged-out";
  mock.emit();
  assert.equal($(".vlt-rail").hidden, true);
  assert.equal(inspector.hidden, true);
});
