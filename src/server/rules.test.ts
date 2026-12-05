import { test } from "node:test";
import assert from "node:assert/strict";
import {
  applicationsOpen,
  checkFundingAmount,
  coordinationFeeCents,
  fundingOpen,
  missionKind,
  recommendationDraft,
  type MissionState,
} from "./rules";
import { isPlanForRole, PLANS } from "../lib/plans";

const base: MissionState = { lifecycle: "published", fundingStatus: "not_required", type: "skill_donation", applicationDeadline: null, fundingDeadline: null };
const now = new Date("2026-12-05T12:00:00Z");

test("AC10: seeking mission never accepts applications", () => {
  assert.equal(applicationsOpen({ ...base, type: "paid", fundingStatus: "seeking" }, now), false);
});
test("AC12: secured mission opens applications", () => {
  assert.equal(applicationsOpen({ ...base, type: "paid", fundingStatus: "secured" }, now), true);
});
test("skill donation published opens applications; draft/assigned do not", () => {
  assert.equal(applicationsOpen(base, now), true);
  assert.equal(applicationsOpen({ ...base, lifecycle: "draft" }, now), false);
  assert.equal(applicationsOpen({ ...base, lifecycle: "assigned" }, now), false);
});
test("expired application deadline closes applications", () => {
  assert.equal(applicationsOpen({ ...base, applicationDeadline: "2026-12-04" }, now), false);
  assert.equal(applicationsOpen({ ...base, applicationDeadline: "2026-12-05" }, now), true);
});
test("funding only on published paid seeking missions before deadline", () => {
  const paid = { ...base, type: "paid" as const, fundingStatus: "seeking" as const };
  assert.equal(fundingOpen(paid, now), true);
  assert.equal(fundingOpen({ ...paid, fundingStatus: "secured" }, now), false);
  assert.equal(fundingOpen({ ...paid, fundingDeadline: "2026-12-01" }, now), false);
  assert.equal(fundingOpen(base, now), false);
});
test("AC11/AC13: partial funding does not secure; overshoot rejected; exact completes", () => {
  assert.deepEqual(checkFundingAmount(100_00, 0, 40_00), { ok: true, remainingAfter: 60_00, secured: false });
  assert.equal(checkFundingAmount(100_00, 60_00, 50_00).ok, false);
  assert.deepEqual(checkFundingAmount(100_00, 60_00, 40_00), { ok: true, remainingAfter: 0, secured: true });
  assert.equal(checkFundingAmount(100_00, 0, 0).ok, false);
  assert.equal(checkFundingAmount(100_00, 0, 10.5).ok, false);
});
test("derived mission kinds", () => {
  assert.equal(missionKind({ type: "skill_donation", fundingStatus: "not_required" }), "skill_donation");
  assert.equal(missionKind({ type: "paid", fundingStatus: "seeking" }), "to_fund");
  assert.equal(missionKind({ type: "paid", fundingStatus: "secured" }), "funded");
});
test("coordination fee follows the plan", () => {
  assert.equal(coordinationFeeCents(1000_00, PLANS.company_discover.feeBps), 50_00);
  assert.equal(coordinationFeeCents(1000_00, PLANS.company_impact.feeBps), 10_00);
  assert.equal(coordinationFeeCents(1000_00, PLANS.pro_free.feeBps), 0);
});
test("AC03: plan quotas", () => {
  assert.equal(PLANS.pro_free.limits.categories, 1);
  assert.equal(PLANS.pro_premium.limits.categories, 3);
  assert.equal(PLANS.pro_free.limits.activeOffers, 3);
  assert.equal(PLANS.pro_premium.limits.skills, 30);
});
test("plans cannot be taken by another role", () => {
  assert.equal(isPlanForRole("pro_premium", "company"), false);
  assert.equal(isPlanForRole("company_impact", "company"), true);
  assert.equal(isPlanForRole("free_money", "professional"), false);
  assert.equal(isPlanForRole("__proto__", "professional"), false);
});
test("REV-01: recommendation draft is factual and requires completion", () => {
  const d = recommendationDraft({ professionalName: "A", associationName: "B", title: "T", skills: ["X"], revisions: 1 });
  assert.match(d, /après 1 demande de correction/);
  assert.match(d, /\[À compléter/);
  assert.doesNotMatch(d, /excellent|remarquable/i);
});
