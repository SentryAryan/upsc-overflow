// Unit tests for the pure parameter/metric helpers behind the rewritten
// questions endpoints (ARY-183). Run with: node --test tests/unit/
// (Node >= 22.6 strips types from the imported .ts helper directly.)
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  bucketLikes,
  buildFlexibleTitlePattern,
  isValidPage,
  isValidQuestionSortBy,
  isValidSubjectSortBy,
  isValidTagSortBy,
  parseLimit,
  parsePage,
  questionSortSpec,
  totalPagesFor,
} from "../../lib/server/questionParams.ts";

describe("parsePage / isValidPage (old route semantics)", () => {
  it("treats a missing page param as invalid (Number(null) === 0)", () => {
    assert.equal(parsePage(null), 0);
    assert.equal(isValidPage(parsePage(null)), false);
  });

  it("rejects 0, negatives and NaN", () => {
    assert.equal(isValidPage(parsePage("0")), false);
    assert.equal(isValidPage(parsePage("-2")), false);
    assert.equal(isValidPage(parsePage("abc")), false);
  });

  it("rejects fractional pages (ARY-184 F6: $skip must be an integer)", () => {
    assert.equal(isValidPage(parsePage("1.15")), false);
    assert.equal(isValidPage(1.5), false);
    assert.equal(isValidPage(Infinity), false);
  });

  it("accepts positive integers", () => {
    assert.equal(isValidPage(parsePage("1")), true);
    assert.equal(parsePage("3"), 3);
  });
});

describe("parseLimit", () => {
  it("defaults to 10 for missing/zero/invalid values (old `|| 10` behavior)", () => {
    assert.equal(parseLimit(null), 10);
    assert.equal(parseLimit("0"), 10);
    assert.equal(parseLimit("abc"), 10);
    assert.equal(parseLimit("25"), 25);
  });

  it("defaults to 10 for negative/fractional values (ARY-184 F6)", () => {
    assert.equal(parseLimit("-5"), 10);
    assert.equal(parseLimit("2.5"), 10);
    assert.equal(parseLimit("1"), 1);
  });
});

describe("sort validation happens before DB work", () => {
  it("accepts the six question sort options", () => {
    for (const sortBy of [
      "date-desc",
      "date-asc",
      "votes-desc",
      "answers-desc",
      "comments-desc",
      "tags-desc",
    ]) {
      assert.equal(isValidQuestionSortBy(sortBy), true, sortBy);
    }
    assert.equal(isValidQuestionSortBy("bogus"), false);
    assert.equal(isValidQuestionSortBy("questions-desc"), false);
  });

  it("keeps subjects/tags option sets distinct from questions", () => {
    assert.equal(isValidSubjectSortBy("tags-desc"), true);
    assert.equal(isValidSubjectSortBy("date-desc"), false);
    assert.equal(isValidTagSortBy("subjects-desc"), true);
    assert.equal(isValidTagSortBy("tags-desc"), false);
  });
});

describe("questionSortSpec", () => {
  it("maps every sortBy to the DB-side sort used by the aggregation", () => {
    assert.deepEqual(questionSortSpec("date-desc"), { createdAt: -1, _id: 1 });
    assert.deepEqual(questionSortSpec("date-asc"), { createdAt: 1, _id: 1 });
    assert.deepEqual(questionSortSpec("votes-desc"), {
      _votes: -1,
      createdAt: -1,
      _id: 1,
    });
    assert.deepEqual(questionSortSpec("answers-desc"), {
      _answerCount: -1,
      createdAt: -1,
      _id: 1,
    });
    assert.deepEqual(questionSortSpec("comments-desc"), {
      _commentCount: -1,
      createdAt: -1,
      _id: 1,
    });
    assert.deepEqual(questionSortSpec("tags-desc"), {
      _tagCount: -1,
      createdAt: -1,
      _id: 1,
    });
  });

  it("falls back to date-desc for unknown values", () => {
    assert.deepEqual(questionSortSpec("whatever"), { createdAt: -1, _id: 1 });
  });
});

describe("buildFlexibleTitlePattern", () => {
  it("joins characters with .* and spaces with \\s*", () => {
    assert.equal(buildFlexibleTitlePattern("ab"), "a.*b");
    // Space becomes \s* and is still joined with .* (same as the old route).
    assert.equal(buildFlexibleTitlePattern("a b"), "a.*\\s*.*b");
  });

  it("escapes regex metacharacters", () => {
    assert.equal(buildFlexibleTitlePattern("a.b"), "a.*\\..*b");
    assert.equal(buildFlexibleTitlePattern("a+b"), "a.*\\+.*b");
  });

  it("lowercases the query", () => {
    assert.equal(buildFlexibleTitlePattern("Ab"), "a.*b");
  });
});

describe("bucketLikes", () => {
  const likes = [
    { question: "q1", isLiked: true, liker: "u1" },
    { question: "q1", isLiked: true, liker: "u2" },
    { question: "q1", isLiked: false, liker: "me" },
    { question: "q2", isLiked: false, liker: "u3" },
    { answer: "a1", isLiked: true, liker: "me" },
    { question: null, isLiked: true, liker: "u9" },
  ];

  it("counts likes/dislikes per target and sets the current user's flags", () => {
    const byQuestion = bucketLikes(likes, "question", "me");
    assert.deepEqual(byQuestion.get("q1"), {
      likes: 2,
      dislikes: 1,
      likedByMe: false,
      dislikedByMe: true,
    });
    assert.deepEqual(byQuestion.get("q2"), {
      likes: 0,
      dislikes: 1,
      likedByMe: false,
      dislikedByMe: false,
    });

    const byAnswer = bucketLikes(likes, "answer", "me");
    assert.deepEqual(byAnswer.get("a1"), {
      likes: 1,
      dislikes: 0,
      likedByMe: true,
      dislikedByMe: false,
    });
  });

  it("ignores likes without the target field and never flags when logged out", () => {
    const byQuestion = bucketLikes(likes, "question", null);
    assert.equal(byQuestion.has("null"), false);
    assert.equal(byQuestion.get("q1").dislikedByMe, false);
  });

  it("normalizes ObjectId-like targets to strings", () => {
    const fakeObjectId = { toString: () => "abc123" };
    const buckets = bucketLikes(
      [{ question: fakeObjectId, isLiked: true, liker: "u1" }],
      "question",
      "u1"
    );
    assert.equal(buckets.get("abc123").likes, 1);
  });
});

describe("totalPagesFor", () => {
  it("ceil-divides total by limit, 0 total -> 0 pages", () => {
    assert.equal(totalPagesFor(0, 10), 0);
    assert.equal(totalPagesFor(10, 10), 1);
    assert.equal(totalPagesFor(11, 10), 2);
  });
});
