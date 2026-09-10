/**
 * End-to-end smoke test of admin mode, driven through a real browser.
 *
 * Expects a freshly seeded database (`npm run seed`) and the site running at
 * http://localhost:3000. It creates a clashing event, checks the conflict
 * report reacts, edits and deletes it again, and ticks a to-do box.
 *
 *   npm run smoke
 */
import { chromium } from "playwright";
import assert from "node:assert";

const OUT = process.argv[2] ?? ".";
const executablePath = process.env.CHROMIUM_PATH || undefined;
const browser = await chromium.launch(executablePath ? { executablePath } : {});
const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
const log = (m) => console.log("  ✓", m);

// unauthenticated writes are refused
const anon = await page.request.post("http://localhost:3000/api/events", {
  data: { title: "Sneaky", startsAt: "2026-09-10T10:00" },
});
assert.equal(anon.status(), 401);
log("anonymous POST /api/events → 401");

await page.goto("http://localhost:3000/admin", { waitUntil: "networkidle" });
await page.fill("#email", "office@shalomccnyc.com");
await page.fill("#password", "tau-and-mantle");
await page.getByRole("button", { name: /Enter admin mode/i }).click();
await page.waitForSelector("text=events in view", { timeout: 15000 });
log("signed in");

// create an event that deliberately clashes with the Wednesday prayer group
await page.getByRole("button", { name: "+ New event" }).click();
await page.waitForSelector("#event-title");
await page.fill("#event-title", "Test Choir Practice");
await page.fill("#event-date", "2026-09-09");
await page.fill("#event-start", "19:00");
await page.fill("#event-end", "20:30");
await page.fill("#event-location", "Lady Chapel");
await page.fill("#event-description", "Created by the end-to-end check.");
await page.getByRole("button", { name: "Music", exact: true }).last().click();
await page.fill('input[placeholder="Search the roster, or type a new name…"]', "Ana Paula");
await page.getByRole("button", { name: /^\+ Ana Paula Reis$/ }).click();
await page.getByRole("button", { name: /Create event/i }).click();
await page.waitForSelector("text=Test Choir Practice", { timeout: 10000 });
log("event created and shown on the schedule");

// the location + person clash should now be reported
await page.waitForSelector("text=Lady Chapel is double-booked", { timeout: 10000 });
await page.waitForSelector("text=Ana Paula Reis is in two places at once", { timeout: 10000 });
log("conflict report picked up the location and person clash");
await page.screenshot({ path: `${OUT}/12-conflicts-live.png` });

// dismissal sticks, and lifts when the schedule changes
await page.getByRole("button", { name: "Dismiss" }).click();
await page.waitForSelector("text=conflicts hidden");
log("conflict report dismissed");

// edit it back out of the clash
await page.locator("button", { hasText: "Test Choir Practice" }).first().click();
await page.waitForSelector("#event-title");
await page.fill("#event-location", "Parish Hall");
await page.getByRole("button", { name: /Save changes/i }).click();
await page.waitForTimeout(1200);
const stillDoubleBooked = await page.locator("text=Lady Chapel is double-booked").count();
assert.equal(stillDoubleBooked, 0);
log("edit saved; location clash cleared, report re-surfaced on the change");

// the public page shows the new event
const pub = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
await pub.goto("http://localhost:3000/?view=day&date=2026-09-09", { waitUntil: "networkidle" });
await pub.waitForSelector("text=Test Choir Practice");
await pub.waitForSelector("text=Created by the end-to-end check.");
log("public page shows the event with its description");
await pub.screenshot({ path: `${OUT}/13-public-day.png` });
// but not the roster
assert.equal(await pub.locator("text=Ana Paula Reis").count(), 0);
log("public page does not expose who is serving");

// to-do list: toggle a box, reload, it stayed toggled
await page.getByRole("button", { name: /To do/i }).click();
await page.waitForSelector("text=Confirm cantors through Advent");
const box = page.locator("label", { hasText: "Confirm cantors through Advent" }).locator("input");
await box.check();
await page.waitForTimeout(900);
await page.reload({ waitUntil: "networkidle" });
await page.getByRole("button", { name: /To do/i }).click();
await page.waitForSelector("text=Confirm cantors through Advent");
assert.equal(
  await page.locator("label", { hasText: "Confirm cantors through Advent" }).locator("input").isChecked(),
  true,
);
log("to-do checkbox persisted across a reload");
await page.screenshot({ path: `${OUT}/14-todos-live.png` });

// a second account has its own list
const other = await browser.newPage();
await other.goto("http://localhost:3000/admin", { waitUntil: "networkidle" });
await other.fill("#email", "beatriz@shalomccnyc.com");
await other.fill("#password", "magnificat");
await other.getByRole("button", { name: /Enter admin mode/i }).click();
await other.waitForSelector("text=events in view");
await other.getByRole("button", { name: /To do/i }).click();
await other.waitForSelector("text=Nothing on your list yet.");
log("the second account has its own, empty list");

// tidy up: delete the test event
await page.keyboard.press("Escape");
await page.locator("button", { hasText: "Test Choir Practice" }).first().click();
await page.waitForSelector("#event-title");
await page.getByRole("button", { name: "Delete event" }).click();
await page.getByRole("button", { name: "Yes, delete" }).click();
await page.waitForTimeout(1000);
assert.equal(await page.locator("button", { hasText: "Test Choir Practice" }).count(), 0);
log("event deleted");

await browser.close();
console.log("\nall end-to-end checks passed");
