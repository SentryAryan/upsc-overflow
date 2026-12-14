import { createClerkClient } from "@clerk/backend";

const clerkClient = createClerkClient({
  secretKey: process.env.CLERK_SECRET_KEY,
});

// Shape returned by the old per-id helper's callers when a lookup failed.
// Kept identical so existing frontend fallbacks behave the same.
export const ANONYMOUS_USER = {
  firstName: "Anonymous",
  lastName: "",
  imageUrl: null,
} as const;

export type ClerkUserLike = {
  id?: string;
  firstName?: string | null;
  lastName?: string | null;
  imageUrl?: string | null;
  [key: string]: unknown;
};

/**
 * Fetch many Clerk users in batched calls (≤100 ids per call, ARY-184 F2)
 * instead of one request per question/answer/comment (ARY-183).
 * Returns a Map keyed by user id.
 * Users are JSON-round-tripped to plain objects so they are safe to pass
 * through RSC serialization as well as res.json().
 * On any failure (or missing users) callers fall back per-id via
 * `userOrAnonymous`, matching the previous graceful-degradation behavior.
 */
export async function getClerkUsersByIds(
  ids: Array<string | null | undefined>
): Promise<Map<string, ClerkUserLike>> {
  const uniqueIds = [...new Set(ids.filter((id): id is string => Boolean(id)))];
  const users = new Map<string, ClerkUserLike>();
  if (uniqueIds.length === 0) {
    return users;
  }

  // Chunk at 100 ids per call so a large distinct-author set (e.g. a
  // question with many commenters) cannot exceed an undocumented Clerk
  // limit and degrade the whole response to Anonymous (ARY-184 F2).
  const CHUNK_SIZE = 100;
  const chunks: string[][] = [];
  for (let i = 0; i < uniqueIds.length; i += CHUNK_SIZE) {
    chunks.push(uniqueIds.slice(i, i + CHUNK_SIZE));
  }
  await Promise.all(
    chunks.map(async (chunk) => {
      try {
        const { data } = await clerkClient.users.getUserList({
          userId: chunk,
          limit: chunk.length,
        });
        for (const user of data) {
          users.set(
            user.id,
            JSON.parse(JSON.stringify(user)) as ClerkUserLike
          );
        }
      } catch {
        // Intentionally swallowed per chunk: callers substitute
        // ANONYMOUS_USER per id, matching the old per-question try/catch.
      }
    })
  );

  return users;
}

export function userOrAnonymous(
  users: Map<string, ClerkUserLike>,
  id: string | null | undefined
): ClerkUserLike {
  if (id && users.has(id)) {
    return users.get(id)!;
  }
  return { ...ANONYMOUS_USER };
}
