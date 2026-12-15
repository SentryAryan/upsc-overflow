import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  computeStreak,
  durationMinutesFor,
  durationSecFor,
  formatClock,
  istDateKey,
  scoreAttempt,
  timeTakenSec,
} from "../../lib/tests/scoring.ts";

describe("scoreAttempt", () => {
  it("scores +2 correct, -1 wrong, 0 skipped", () => {
    const result = scoreAttempt([0, 1, 2, 3], [0, 2, null, 3]);
    assert.equal(result.correct, 2);
    assert.equal(result.wrong, 1);
    assert.equal(result.skipped, 1);
    assert.equal(result.score, 3);
    assert.equal(result.maxScore, 8);
    assert.equal(result.accuracy, 0.5);
  });

  it("produces per-question verdicts", () => {
    const result = scoreAttempt([1, 0], [1, 3]);
    assert.deepEqual(result.questions, [
      { selected: 1, correctIndex: 1, verdict: "correct" },
      { selected: 3, correctIndex: 0, verdict: "wrong" },
    ]);
  });

  it("treats invalid answers as skipped", () => {
    const result = scoreAttempt([0, 1], [4, undefined]);
    assert.equal(result.skipped, 2);
    assert.equal(result.score, 0);
  });

  it("can go negative when every answer is wrong", () => {
    const result = scoreAttempt([0, 0, 0], [1, 2, 3]);
    assert.equal(result.score, -3);
    assert.equal(result.maxScore, 6);
  });

  it("handles an empty paper", () => {
    const result = scoreAttempt([], []);
    assert.equal(result.score, 0);
    assert.equal(result.accuracy, 0);
  });
});

describe("duration", () => {
  it("uses 45 seconds per question, rounded up to minutes", () => {
    assert.equal(durationMinutesFor(10), 8);
    assert.equal(durationMinutesFor(25), 19);
    assert.equal(durationMinutesFor(50), 38);
    assert.equal(durationSecFor(10), 480);
    assert.equal(durationSecFor(25), 1140);
    assert.equal(durationSecFor(50), 2280);
  });
});

describe("timeTakenSec", () => {
  it("caps the time at the deadline", () => {
    const start = "2026-01-01T10:00:00.000Z";
    const deadline = "2026-01-01T10:08:00.000Z";
    assert.equal(timeTakenSec(start, "2026-01-01T10:03:00.000Z", deadline), 180);
    assert.equal(timeTakenSec(start, "2026-01-01T10:20:00.000Z", deadline), 480);
  });
});

describe("formatClock", () => {
  it("formats mm:ss", () => {
    assert.equal(formatClock(0), "00:00");
    assert.equal(formatClock(65), "01:05");
    assert.equal(formatClock(-4), "00:00");
  });
});

describe("computeStreak", () => {
  const now = "2026-01-10T06:00:00.000Z";
  it("is zero with no attempts", () => {
    assert.equal(computeStreak([], now), 0);
  });
  it("counts consecutive IST days including today", () => {
    assert.equal(
      computeStreak(
        ["2026-01-10T01:00:00.000Z", "2026-01-09T01:00:00.000Z", "2026-01-08T01:00:00.000Z"],
        now
      ),
      3
    );
  });
  it("keeps the streak alive when the last attempt was yesterday", () => {
    assert.equal(
      computeStreak(["2026-01-09T01:00:00.000Z", "2026-01-08T01:00:00.000Z"], now),
      2
    );
  });
  it("breaks a streak older than yesterday", () => {
    assert.equal(computeStreak(["2026-01-07T01:00:00.000Z"], now), 0);
  });
  it("groups dates by Asia/Kolkata boundary", () => {
    assert.equal(istDateKey("2026-01-09T19:00:00.000Z"), "2026-01-10");
  });
});
