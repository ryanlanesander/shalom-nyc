import assert from "node:assert/strict";
import test from "node:test";
import {
  parseCellCalendar,
  parseCommunityCalendar,
  parseCsv,
  parseDateCell,
} from "../lib/sheets.ts";

const range = (start, end = start) => ({ start, end });

test("reads quoted cells with commas, quotes and line breaks", () => {
  assert.deepEqual(parseCsv('a,"b, ""c""\nd"\r\ne,'), [["a", 'b, "c"\nd'], ["e", ""]]);
});

test("reads the ways dates are typed in the sheets", () => {
  const may = { year: 2026, month: 5 };
  const cases = {
    "7th (Sat)": range("2026-05-07"),
    "25 (Wed)": range("2026-05-25"),
    "5th (Wed))": range("2026-05-05"),
    "3rd (Sun) to 10th (Sun)": range("2026-05-03", "2026-05-10"),
    "24 (Sun) a 31 (Sun)": range("2026-05-24", "2026-05-31"),
    "18th (Sat) - 19th (Sun)": range("2026-05-18", "2026-05-19"),
    "7th (Fri) 16th (Sun)": range("2026-05-07", "2026-05-16"),
    "Aug 30th (Sun) to Sep 14th (Mon)": range("2026-08-30", "2026-09-14"),
    "27th (Sat) to July 4th (Sat)": range("2026-05-27", "2026-07-04"),
    TBD: null,
  };
  for (const [cell, expected] of Object.entries(cases)) {
    assert.deepEqual(parseDateCell(cell, may), expected, cell);
  }
});

test("carries ranges across the new year and rejects impossible dates", () => {
  assert.deepEqual(
    parseDateCell("Dec 30th to Jan 2nd", { year: 2026, month: 12 }),
    range("2026-12-30", "2027-01-02"),
  );
  assert.deepEqual(
    parseDateCell("Dec 30th to Jan 2nd", { year: 2027, month: 1 }),
    range("2026-12-30", "2027-01-02"),
  );
  assert.equal(parseDateCell("31st", { year: 2026, month: 2 }), null);
});

test("community calendar hides review notes and called-off events", () => {
  const csv = [
    ",Shalom - 2026 Calendar,,,REVIEW SECTION",
    ",JUNE 2026,,,Status,Met?,Rating,Improvements",
    ",3rd (Wed),Young Adult Mass,San Damiano Mission/Liturgy,Completed,Yes,4,PRIVATE NOTE",
    ",4th (Thu),Party,Events,Canceled",
    ",5th (Fri),Picnic,Events,Postponed",
    ",TBD,Pilgrimage,Regional Office,",
  ].join("\n");
  const { events, undated } = parseCommunityCalendar(csv);
  assert.equal(events.length, 1);
  assert.equal(events[0].startsAt, "2026-06-03T00:00");
  assert.deepEqual(events[0].ministries, ["liturgy"]);
  assert.deepEqual(undated, [{ title: "Pilgrimage", month: "2026-06" }]);
  assert.ok(!JSON.stringify(events).includes("PRIVATE NOTE"));
});

test("cell calendar keeps vigil rotas with the vigil and splits off notes", () => {
  const csv = [
    "Cell Calendar,,",
    "June 2026,,",
    '5th (Fri),Night Vigil,"From 10 pm to 2 am: Ann, Bo\nFrom 2am to 6am: Cy\n\nDee\'s Bday"',
    "6th (Sat),,Outreach",
  ].join("\n");
  const { events } = parseCellCalendar(csv);
  assert.deepEqual(
    events.map((e) => [e.title, e.ministries[0], e.description]),
    [
      ["Night Vigil", "commitment", "From 10 pm to 2 am: Ann, Bo\nFrom 2am to 6am: Cy"],
      ["Dee's Bday", "information", null],
      ["Outreach", "information", null],
    ],
  );
  assert.equal(new Set(events.map((e) => e.id)).size, events.length);
});
