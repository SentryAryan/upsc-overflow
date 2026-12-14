"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Brain } from "lucide-react";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import PulsatingLoader from "@/components/Loaders/PulsatingLoader";
import { Response } from "@/components/ai-elements/response";

interface TestData {
  _id: string;
  questions: string;
  answers: string[];
  review: string;
  ai_model: string;
  creator: string;
  createdAt: string;
  updatedAt: string;
}

export default function TestViewPage() {
  const [testData, setTestData] = useState<TestData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const searchParams = useSearchParams();
  const router = useRouter();
  const testId = searchParams.get("testId");

  useEffect(() => {
    const fetchTest = async () => {
      if (!testId) {
        setError("Test ID is required");
        setLoading(false);
        return;
      }

      try {
        const response = await axios.get(
          `/api/test/getTestById?testId=${testId}`
        );
        setTestData(response.data.data);
        setLoading(false);
      } catch (err: any) {
        console.error("Error fetching test:", err);
        setError(err.response?.data?.message || "Failed to fetch test");
        setLoading(false);
      }
    };

    fetchTest();
  }, [testId]);

  if (loading) {
    return (
      <div className="max-w-4xl w-full flex flex-col gap-6 items-center px-4 md:px-6 py-8 min-h-screen">
        
        <div className="flex items-center justify-center gap-4 text-card-foreground mt-6 md:mt-2">
          <span className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-accent text-primary border border-border card-shadow-no-hover">
            <Brain className="w-4 h-4 sm:w-5 sm:h-5" />
          </span>
          <h1 className="text-4xl md:text-5xl font-bold text-foreground text-center">
            AI Test Viewer
          </h1>
        </div>
        <div className="w-full max-w-4xl rounded-lg p-4 md:p-6 scroll-smooth mt-4">
          <PulsatingLoader />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl w-full flex flex-col gap-6 items-center px-4 md:px-6 py-8 min-h-screen">
        
        <div className="flex items-center justify-center gap-4 text-card-foreground mt-6 md:mt-2">
          <span className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-accent text-primary border border-border card-shadow-no-hover">
            <Brain className="w-4 h-4 sm:w-5 sm:h-5" />
          </span>
          <h1 className="text-4xl md:text-5xl font-bold text-foreground text-center">
            AI Test Viewer
          </h1>
        </div>
        <div className="w-full max-w-4xl rounded-lg p-4 md:p-6 scroll-smooth mt-4">
          <div className="text-center text-destructive">
            <p>Error: {error}</p>
            <Button onClick={() => router.push("/aiTest")} className="mt-4">
              Generate New Test
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!testData) {
    return (
      <div className="max-w-4xl w-full flex flex-col gap-6 items-center px-4 md:px-6 py-8 min-h-screen">
        
        <div className="flex items-center justify-center gap-4 text-card-foreground mt-6 md:mt-2">
          <span className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-accent text-primary border border-border card-shadow-no-hover">
            <Brain className="w-4 h-4 sm:w-5 sm:h-5" />
          </span>
          <h1 className="text-4xl md:text-5xl font-bold text-foreground text-center">
            AI Test Viewer
          </h1>
        </div>
        <div className="w-full max-w-4xl rounded-lg p-4 md:p-6 scroll-smooth mt-4">
          <div className="text-center">
            <p>No test data found</p>
            <Button onClick={() => router.push("/aiTest")} className="mt-4">
              Generate New Test
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Parse questions from the stored format
  const parseQuestions = (questionsText: string): string[] => {
    // Assuming questions are separated by newlines or numbered
    return questionsText.split("\n").filter((q) => q.trim() !== "");
  };

  const questions = parseQuestions(testData.questions);

  return (
    <div className="max-w-4xl w-full flex flex-col gap-6 items-center px-4 md:px-6 py-8 min-h-screen">
      

      {/* Title */}
      <div className="flex items-center justify-center gap-4 text-card-foreground mt-6 md:mt-2">
        <span className="inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-accent text-primary border border-border card-shadow-no-hover">
          <Brain className="w-4 h-4 sm:w-5 sm:h-5" />
        </span>
        <h1 className="text-4xl md:text-5xl font-bold text-foreground text-center">
          AI Test Viewer
        </h1>
      </div>

      {/* Test Info */}
      <div className="w-full max-w-4xl rounded-lg p-4 md:p-6 bg-background border border-mode card-shadow-no-hover mb-6">
        <div className="flex justify-between items-center">
          <p className="text-sm text-muted-foreground">
            Generated on: {new Date(testData.createdAt).toLocaleDateString()}
          </p>
          <Button
            onClick={() => router.push("/aiTest")}
            variant="outline"
            size="sm"
          >
            Generate New Test
          </Button>
        </div>
      </div>

      {/* Questions Section */}
      <div
        className={cn(
          "w-full bg-card border border-border rounded-lg p-4 md:p-6 shadow-[var(--shadow-mode)] scroll-smooth"
        )}
      >
        <h2 className="text-2xl font-bold mb-4 text-center">Test Questions</h2>
        <div className="p-3 rounded-md border border-border bg-background">
          <Response className="leading-relaxed p-2">
            {testData.questions}
          </Response>
        </div>
      </div>

      {/* Answers Section */}
      <div
        className={cn(
          "w-full bg-card border border-border rounded-lg p-4 md:p-6 shadow-[var(--shadow-mode)] scroll-smooth mt-4"
        )}
      >
        <h2 className="text-2xl font-bold mb-4 text-center">Your Answers</h2>
        <div className="space-y-4">
          {testData.answers.map((answer, index) => (
            <div
              key={index}
              className="p-3 rounded-md border border-border bg-background"
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="font-semibold">Answer {index + 1}:</span>
              </div>
              <Response className="leading-relaxed p-2">{answer}</Response>
            </div>
          ))}
        </div>
      </div>

      {/* Review Section */}
      <div
        className={cn(
          "w-full bg-card border border-border rounded-lg p-4 md:p-6 shadow-[var(--shadow-mode)] scroll-smooth mt-4"
        )}
      >
        <h2 className="text-2xl font-bold mb-4 text-center">AI Review</h2>
        <div className="p-3 rounded-md border border-border bg-background">
          <Response className="leading-relaxed p-2">{testData.review}</Response>
        </div>
      </div>
    </div>
  );
}
