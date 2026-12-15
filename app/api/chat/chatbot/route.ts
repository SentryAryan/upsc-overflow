// ARY-188: /chat and /chatbot are merged into /chat on the single
// /api/chat route. This thin compat re-export keeps any already-open
// /chatbot tab (which posts here) working against the unified route
// instead of 404ing. New code must post to /api/chat directly.
export { POST } from "../route";

export const maxDuration = 60;
