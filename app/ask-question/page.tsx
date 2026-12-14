"use client";

import { AskQuestionFormTA } from "@/components/Forms/AskQuestionFormTA";
import PulsatingLoader from "@/components/Loaders/PulsatingLoader";
import { useAuth } from "@clerk/nextjs";
import { FileQuestion } from "lucide-react";
import { useState } from "react";
const AskQuestionPage = () => {
  const { userId } = useAuth();
  const [isLoading, setIsLoading] = useState<boolean>(false);

  return (
    <div className="container flex flex-col items-center justify-center pt-12 md:pt-0 px-4 rounded-lg min-h-screen w-full mx-auto">
      <div className="w-full px-4">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 text-card-foreground mb-2">
            <span className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-accent text-primary border border-border card-shadow">
              <FileQuestion className="w-4 h-4 sm:w-5 sm:h-5" />
            </span>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground text-center">
              Ask Question
            </h1>
          </div>
          <p className="text-muted-foreground text-base">
            Share your question with the community and get expert answers
          </p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center h-[40vh] md:h-[70vh] bg-card border border-border rounded-lg shadow-[var(--shadow-mode)]">
            <PulsatingLoader />
          </div>
        ) : (
          <div className="flex justify-center w-full">
            {/* <AskQuestionForm
              userId={userId || null}
              isLoading={isLoading}
              setIsLoading={setIsLoading}
            /> */}
            
            <AskQuestionFormTA
              userId={userId || null}
              isLoading={isLoading}
              setIsLoading={setIsLoading}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default AskQuestionPage;
