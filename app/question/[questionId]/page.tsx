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

  const { userId } = await auth();

  try {
    await dbConnect();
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
