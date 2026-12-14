"use client";

import SubjectFilter from "./SubjectFilter2";

// ARY-183 item 4: the home page is now a Server Component, so the selected
// subject comes from searchParams (server) instead of Redux. SubjectFilter2
// already pushes the new subject into the URL itself; navigation re-renders
// the server page with the new filter. handleSelectSubject only synced
// Redux before, which nothing on the new home page reads anymore.
export default function HomeSubjectFilter({
  subjects,
  selectedSubject,
}: {
  subjects: string[];
  selectedSubject: string | null;
}) {
  return (
    <SubjectFilter
      subjects={subjects}
      selectedSubject={selectedSubject}
      handleSelectSubject={() => {}}
      isLoading={false}
    />
  );
}
