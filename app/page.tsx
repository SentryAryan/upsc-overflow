import HomePagination from "@/components/Filters/HomePagination";
import SortFilter from "@/components/Filters/SortFilter";
import HomeSubjectFilter from "@/components/Filters/HomeSubjectFilter";
import SearchBar from "@/components/Forms/SearchBar";
import QuestionCard from "@/components/Cards/QuestionCard";
import { QuestionType } from "@/db/models/question.model";
import subjectsEnum from "@/lib/constants/subjects";
import {
  isValidPage,
  isValidQuestionSortBy,
  parsePage,
} from "@/lib/server/questionParams";
import {
  fetchQuestionsPage,
  getCachedDistinctSubjects,
} from "@/lib/server/questions";
import { Home as HomeIcon } from "lucide-react";
import { redirect } from "next/navigation";

export interface QuestionCardProps extends QuestionType {
  likesAnswersComments: {
    likes: number;
    dislikes: number;
    answers: number;
    comments: number;
  };
}

export const sortByOptions = [
  "date-desc",
  "date-asc",
  "votes-desc",
  "answers-desc",
  "comments-desc",
  "tags-desc",
];

// ARY-183 item 4: questions are fetched on the server so the list arrives
// with the HTML (no axios-in-useEffect waterfall + skeleton). Invalid
// page/sortBy/subject params redirect exactly like the old client-side
// error handling in lib/tanstack-react-query/queries.ts did.
export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolvedSearchParams = await searchParams;
  const getParam = (key: string): string | undefined => {
    const value = resolvedSearchParams[key];
    return Array.isArray(value) ? value[0] : value;
  };

  const rawPage = getParam("page");
  const rawSortBy = getParam("sortBy");
  const rawSubject = getParam("subject");
  const page = rawPage === undefined ? 1 : parsePage(rawPage);
  const sortByValid = !rawSortBy || isValidQuestionSortBy(rawSortBy);
  const subjectValid = !rawSubject || subjectsEnum.includes(rawSubject);

  if (rawPage !== undefined && !isValidPage(page)) {
    const params = new URLSearchParams({ page: "1" });
    if (rawSortBy && isValidQuestionSortBy(rawSortBy)) {
      params.set("sortBy", rawSortBy);
    }
    if (rawSubject && subjectValid) {
      params.set("subject", rawSubject);
    }
    redirect(`?${params.toString()}`);
  }
  if (!sortByValid) {
    const params = new URLSearchParams({
      page: isValidPage(page) ? String(page) : "1",
      sortBy: "date-desc",
    });
    if (rawSubject && subjectValid) {
      params.set("subject", rawSubject);
    }
    redirect(`?${params.toString()}`);
  }
  if (!subjectValid) {
    const params = new URLSearchParams({
      page: isValidPage(page) ? String(page) : "1",
    });
    if (rawSortBy && isValidQuestionSortBy(rawSortBy)) {
      params.set("sortBy", rawSortBy);
    }
    redirect(`?${params.toString()}`);
  }

  const [{ questions, totalPages, totalQuestions }, subjects] =
    await Promise.all([
      fetchQuestionsPage({
        page,
        sortBy: rawSortBy || undefined,
        subject: rawSubject || undefined,
        homePage: true,
      }),
      getCachedDistinctSubjects(),
    ]);

  if (totalQuestions > 0 && page > totalPages) {
    const params = new URLSearchParams({ page: "1" });
    if (rawSortBy) params.set("sortBy", rawSortBy);
    if (rawSubject) params.set("subject", rawSubject);
    redirect(`?${params.toString()}`);
  }

  return (
    <div
      className={`mx-auto flex flex-col items-center w-full px-6 md:px-10 gap-8`}
    >
      {/* Title */}
      <div className="flex items-center justify-center gap-4 text-card-foreground mt-10 md:mt-0">
        <span className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-accent text-primary border border-border card-shadow">
          <HomeIcon className="w-4 h-4 sm:w-5 sm:h-5" />
        </span>
        <h1
          className="text-4xl md:text-5xl font-bold text-foreground text-center"
        >
          Home({questions.length})
        </h1>
      </div>
      <SearchBar />
      <HomePagination
        totalPages={totalPages}
        subject={rawSubject || undefined}
      />

      <HomeSubjectFilter
        subjects={subjects}
        selectedSubject={rawSubject || null}
      />

      <SortFilter />

      {questions.length === 0 ? (
        <p className="text-center mt-4 text-muted-foreground animate-slide-up flex justify-center items-center h-[20vh] sm:h-[30vh]">
          No questions found.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-8 w-full">
          {questions.map((question) => (
            <QuestionCard
              key={String(question._id)}
              question={question as unknown as QuestionCardProps}
            />
          ))}
        </div>
      )}
    </div>
  );
}
