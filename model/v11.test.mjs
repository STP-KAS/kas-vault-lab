import test from "node:test";
import assert from "node:assert/strict";
import { compoundPower, fractionBelow } from "./issues.mjs";
import {
  crashAtHour,
  hoursUntil,
  provenHours,
  runMinutes,
  lowerMedian,
  splitMedian,
  stepQuote,
  windowMovePct,
} from "./v11.mjs";

test("one 10-minute window is the paper's 3.79 and 4.68 percent", () => {
  const move = windowMovePct(600);
  assert.equal(move.upPct, 3.79);
  assert.equal(move.downPct, 4.68);
});

test("proven time is the gap, and it stops at one window", () => {
  assert.equal(provenHours(0, 60), 60 / 3600);
  assert.equal(provenHours(0, 600), 600 / 3600);
  assert.equal(provenHours(0, 6000), 600 / 3600);
});

test("the bound is the paper's continuous hours, and whole hours still differ", () => {
  assert.ok(Math.abs(hoursUntil(100, 200, true) - 3.106) < 0.001);
  assert.ok(Math.abs(hoursUntil(100, 250, true) - 4.106) < 0.001);
  assert.ok(Math.abs(hoursUntil(100, 50, false) - 2.409) < 0.001);
  assert.ok(Math.abs(hoursUntil(100, 10, false) - 8.004) < 0.001);
  const up3 = compoundPower(3, 5, 4);
  const up4 = compoundPower(4, 5, 4);
  assert.equal(fractionBelow(up3, 2, 1), true);
  assert.equal(fractionBelow(up4, 2, 1), false);
  const old7 = compoundPower(7, 11, 10);
  const old8 = compoundPower(8, 11, 10);
  assert.equal(fractionBelow(old7, 2, 1), true);
  assert.equal(fractionBelow(old8, 2, 1), false);
  const down2 = compoundPower(2, 3, 4);
  const down3 = compoundPower(3, 3, 4);
  assert.equal(fractionBelow(down2, 1, 2), false);
  assert.equal(fractionBelow(down3, 1, 2), true);
});

test("equation 2 clamps toward the median and does not pass it", () => {
  assert.equal(stepQuote(100, 1000, 1 / 6).toFixed(2), "103.79");
  assert.equal(stepQuote(100, 1, 1 / 6).toFixed(2), "95.32");
  assert.equal(stepQuote(100, 90, 1), 90);
  assert.equal(stepQuote(100, 200, 0), 100);
});

test("a full hour of the page crash is 75, and the first minute is 99.52", () => {
  const firstMinute = runMinutes(100, 1, () => 40);
  assert.equal(firstMinute[0].toFixed(2), "99.52");
  assert.equal(crashAtHour(0), 100);
  assert.equal(crashAtHour(1).toFixed(2), "75.00");
  assert.equal(crashAtHour(2).toFixed(2), "56.25");
  assert.equal(crashAtHour(3).toFixed(2), "42.19");
  assert.ok(Math.abs(crashAtHour(4) - 40) < 0.01);
  assert.equal(crashAtHour(5).toFixed(2), "50.00");
  assert.ok(crashAtHour(8) > 97 && crashAtHour(8) < 98);
  assert.equal(crashAtHour(9).toFixed(2), "100.00");
});

test("an even split keeps the lower price, and one extra high vote flips it", () => {
  assert.equal(splitMedian(3000, 3000, 26200, 26226), 26200);
  assert.equal(splitMedian(3000, 3, 26200, 26226), 26200);
  assert.equal(splitMedian(2999, 3001, 26200, 26226), 26226);
});

test("the 9 Dec selected-parent counts stay with the larger side", () => {
  // 289 at 26200 and 11 at 26270. 11 at 26270 and 649 at 26300.
  assert.equal(splitMedian(289, 11, 26200, 26270), 26200);
  assert.equal(splitMedian(11, 649, 26270, 26300), 26300);
});

test("sixteen lower votes do not move 2893 higher votes", () => {
  // 16 desk votes under 2893 votes at 26100. 253 pool-name blocks added as lower votes still miss the index.
  assert.equal(splitMedian(16, 2893, 26079, 26100), 26100);
  assert.equal(splitMedian(269, 2893, 26079, 26100), 26100);
});

test("the later 9 Dec votes keep 26000", () => {
  const votes = [];
  for (let i = 0; i < 266; i += 1) votes.push(25_900);
  for (let i = 0; i < 21; i += 1) votes.push(25_974);
  for (let i = 0; i < 76; i += 1) votes.push(25_996);
  for (let i = 0; i < 2422; i += 1) votes.push(26_000);
  for (let i = 0; i < 119; i += 1) votes.push(26_112);
  assert.equal(votes.length, 2_904);
  assert.equal(lowerMedian(votes), 26_000);
  const withNames = votes.concat(new Array(240).fill(25_974));
  assert.equal(withNames.length, 3_144);
  assert.equal(lowerMedian(withNames), 26_000);
});
