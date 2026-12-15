"use client";

import PaperCard from "@/components/Cards/PaperCard";
import TestCard from "@/components/Cards/TestCard";
import PulsatingLoader from "@/components/Loaders/PulsatingLoader";
import { Button } from "@/components/ui/button";
import { TestPaperSummary } from "@/lib/tests/clientTypes";
import { Doc } from "@/convex/_generated/dataModel";
import { useUser } from "@clerk/nextjs";
import axios from "axios";
import { useQuery } from "convex/react";
import { Search } from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import { api } from "../../convex/_generated/api";

type Filter = "all" | "not-attempted" | "attempted";

export default function AllTestsPage() {
  const { user } = useUser();
  const [papers, setPapers] = useState<TestPaperSummary[] | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");

  const legacyTests = useQuery(
    api["test_table_functions"].testTableFunctions.getAllTestsOfUser,
    {
      creator: user?.id || "",
    }
  );

  useEffect(() => {
    let cancelled = false;
    axios
      .get("/api/tests")
      .then((response) => {
        if (!cancelled) setPapers(response.data?.data || []);
      })
      .catch((error) => {
        if (!cancelled) {
          setErrorMessage(
            error?.response?.data?.message || "Could not load your tests."
          );
          setPapers([]);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredPapers = useMemo(() => {
    if (!papers) return [];
    const query = search.trim().toLowerCase();
    return papers.filter((paper) => {
      if (filter === "attempted" && paper.attemptsCount === 0) return false;
      if (filter === "not-attempted" && paper.attemptsCount > 0) return false;
      if (query) {
        const haystack = `${paper.subject} ${paper.difficulty} ${paper.aiModel}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }, [papers, filter, search]);

  const filteredLegacy = useMemo(() => {
    if (!legacyTests) return [];
    const query = search.trim().toLowerCase();
    if (!query) return legacyTests as Doc<"tests">[];
    return (legacyTests as Doc<"tests">[]).filter((test) =>
      `${test.subject || ""} ${test.questions || ""} ${test.ai_model || ""}`
        .toLowerCase()
        .includes(query)
    );
  }, [legacyTests, search]);

  return (
    <div className="mx-auto flex flex-col items-center w-full max-w-5xl px-4 md:px-6 gap-6 py-6 md:py-10">
      <div className="w-full">
        <span className="kicker">All tests</span>
        <h1 className="text-4xl md:text-5xl font-bold text-foreground">
          Every set you have made.
        </h1>
        <p className="text-muted-foreground mt-2">
          New MCQ tests with attempts and scores, plus your older text-review
          tests in read-only mode.
        </p>
      </div>

      <div className="w-full flex gap-2 flex-wrap items-center">
        <label className="flex items-center gap-2 flex-1 min-w-[220px] bg-card border border-border rounded-md px-3 h-10">
          <Search className="w-4 h-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search tests by subject, difficulty or model"
            aria-label="Search tests"
            className="flex-1 bg-transparent outline-none text-sm text-foreground"
          />
        </label>
        <div className="flex gap-2">
          {(
            [
              ["all", "All"],
              ["not-attempted", "Not attempted"],
              ["attempted", "Attempted"],
            ] as [Filter, string][]
          ).map(([value, label]) => (
            <Button
              key={value}
              size="sm"
              variant={filter === value ? "default" : "outline"}
              onClick={() => setFilter(value)}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>

      {papers === null ? (
        <div className="flex items-center justify-center h-[10vh]">
          <PulsatingLoader />
        </div>
      ) : errorMessage ? (
        <p className="text-center text-destructive">{errorMessage}</p>
      ) : filteredPapers.length === 0 ? (
        <p className="text-center text-muted-foreground py-6">
          {papers.length === 0
            ? "No MCQ tests yet. Generate your first test on the test page."
            : "No tests match these filters."}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 w-full">
          {filteredPapers.map((paper) => (
            <PaperCard key={paper._id} paper={paper} />
          ))}
        </div>
      )}

      <section className="w-full mt-4">
        <div className="flex items-baseline justify-between gap-3 mb-3">
          <div>
            <h2 className="text-2xl font-bold text-foreground">
              Legacy text tests
            </h2>
            <p className="text-sm text-muted-foreground">
              Older AI tests store a text review and 5 written answers, so they
              cannot be scored. They stay readable here.
            </p>
          </div>
        </div>
        {legacyTests === undefined ? (
          <div className="flex items-center justify-center h-[5vh]">
            <PulsatingLoader />
          </div>
        ) : filteredLegacy.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No legacy tests found.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-6 w-full">
            {filteredLegacy.map((test) => (
              <TestCard key={test._id} test={test} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
