import { redirect } from "next/navigation";

// ARY-188: the standalone /chatbot page (in-memory only, no stored tabs,
// fake web-search toggle) is merged into /chat. /chatbot now redirects to
// the canonical page so old bookmarks and links keep working.
export default function ChatbotPage() {
  redirect("/chat");
}
