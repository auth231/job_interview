"use client";

import { useAppState } from "@/components/state/app-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Navbar from "@/components/dashboard/navbar";
import ProviderForm from "@/components/jobs/provider-form";
import JobList from "@/components/jobs/job-list";
import StudentProfile from "@/components/dashboard/student-profile";

export default function DashboardPage() {
  const { currentUser } = useAppState();
  const router = useRouter();
  const [role, setRole] = useState<"provider" | "student" | "profile" | null>(
    null
  );

  // Guard: redirect if not logged in
  useEffect(() => {
    if (!currentUser) {
      router.replace("/login");
    }
  }, [currentUser, router]);

  if (!currentUser) return null;

  return (
    <main className="min-h-dvh flex flex-col">
      <Navbar />
      <section className="container mx-auto p-4 flex-1 space-y-6">
        {role && (
          <div>
            <Button
              variant="ghost"
              onClick={() => setRole(null)}
              aria-label="Go back to role selection"
              className="px-0"
            >
              ← Back
            </Button>
          </div>
        )}

        {!role && (
          <>
            <div className="space-y-1">
              <h1 className="text-2xl font-semibold text-pretty">
                Choose your path
              </h1>
              <p className="text-muted-foreground">
                Post jobs as a provider or browse and complete jobs as a
                student.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <Card className="transition hover:shadow-md hover:border-primary">
                <CardHeader>
                  <CardTitle className="text-pretty">Job Provider</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Post a job by entering details like owner name, phone,
                    address, job type, description, location, duration, and
                    amount paid.
                  </p>
                  <Button onClick={() => setRole("provider")}>
                    I am a Job Provider
                  </Button>
                </CardContent>
              </Card>

              <Card className="transition hover:shadow-md hover:border-primary">
                <CardHeader>
                  <CardTitle className="text-pretty">Student</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Browse available jobs posted by providers, take a job to
                    start, and mark it as completed when done.
                  </p>
                  <Button
                    variant="secondary"
                    onClick={() => setRole("student")}
                  >
                    I am a Student
                  </Button>
                </CardContent>
              </Card>

              <Card className="transition hover:shadow-md hover:border-primary">
                <CardHeader>
                  <CardTitle className="text-pretty">My Profile</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    View your student profile, track jobs taken, earnings, and
                    ratings from job providers.
                  </p>
                  <Button variant="outline" onClick={() => setRole("profile")}>
                    View My Profile
                  </Button>
                </CardContent>
              </Card>
            </div>
          </>
        )}

        {role === "provider" && (
          <div className="space-y-6">
            <ProviderForm />
            <JobList mode="provider" />
          </div>
        )}

        {role === "student" && (
          <div className="space-y-6">
            <JobList mode="student" />
          </div>
        )}

        {role === "profile" && (
          <div className="space-y-6">
            <StudentProfile />
          </div>
        )}
      </section>
    </main>
  );
}
