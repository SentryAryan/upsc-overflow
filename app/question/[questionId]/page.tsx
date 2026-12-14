import { Suspense } from "react";
import Save from "@/db/models/save.model";
import dbConnect from "@/db/dbConnect";
import { fetchQuestionById } from "@/lib/server/questions";
import { auth } from "@clerk/nextjs/server";
import mongoose from "mongoose";
import QuestionPageClient, {
  AnswerWithUser,
  CommentWithUser,
} from "./QuestionPageClient";
import { QuestionType } from "@/db/models/question.model";

// ARY-183 follow-up: server-render the question page (like home) so the
// question, answers, and comments arrive with the HTML instead of waiting
// on a browser-side getQuestionById request after load — that request was
// what pushed question-page LCP past 2.5 s on the preview. All interactive
// behavior stays in QuestionPageClient, seeded from these props.
// Not-found parity: the old client page showed "Question not found" for
// invalid ids and API 404s alike; passing nulls reproduces that exactly.
//
// Cold-start follow-up (ARY-183): the data fetch sits behind <Suspense> so
// the layout shell streams as the first byte and only the question content
// waits on auth + MongoDB connect + Clerk user lookup. Those legs still
// gate LCP, but TTFB no longer includes them. auth() and dbConnect() also
// start together instead of one after the other.
export default async function QuestionPage({
  params,
}: {
  params: Promise<{ questionId: string }>;
}) {
  const { questionId } = await params;

  if (!mongoose.Types.ObjectId.isValid(questionId)) {
    return (
      <QuestionPageClient
        key={questionId}
        questionId={questionId}
        initialQuestion={null}
        initialAnswers={[]}
        initialQuestionComments={[]}
        initialIsSaved={false}
      />
    );
  }

  return (
    <Suspense
      fallback={
        <div
          aria-busy="true"
          className="w-full max-w-3xl space-y-4 px-4 py-6"
        >
          <div className="h-8 w-3/4 animate-pulse rounded bg-muted" />
          <div className="h-4 w-full animate-pulse rounded bg-muted" />
          <div className="h-4 w-5/6 animate-pulse rounded bg-muted" />
        </div>
      }
    >
      <QuestionData questionId={questionId} />
    </Suspense>
  );
}

async function QuestionData({ questionId }: { questionId: string }) {
  const authPromise = auth();
  const dbPromise = dbConnect();
  const [{ userId }] = await Promise.all([authPromise, dbPromise]);

  try {
    const [data, save] = await Promise.all([
      fetchQuestionById(questionId, userId),
      userId
        ? Save.findOne({ question: questionId, saver: userId }).lean()
        : Promise.resolve(null),
    ]);

    return (
      <QuestionPageClient
        key={questionId}
        questionId={questionId}
        initialQuestion={data as unknown as QuestionType}
        initialAnswers={
          (data.answersWithCommentsAndUsers ?? []) as unknown as AnswerWithUser[]
        }
        initialQuestionComments={
          (data.questionComments ?? []) as unknown as CommentWithUser[]
        }
        initialIsSaved={Boolean(save)}
      />
    );
  } catch {
    return (
      <QuestionPageClient
        key={questionId}
        questionId={questionId}
        initialQuestion={null}
        initialAnswers={[]}
        initialQuestionComments={[]}
        initialIsSaved={false}
      />
    );
  }
}
