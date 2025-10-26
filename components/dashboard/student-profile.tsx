"use client";

import { useAppState } from "@/components/state/app-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";

export default function StudentProfile() {
  const { jobs, currentUser } = useAppState();

  // Get all jobs assigned to current student
  const studentJobs = jobs.filter(
    (j) => j.assignedToEmail === currentUser?.email
  );

  // Calculate stats
  const totalJobsTaken = studentJobs.length;
  const completedJobs = studentJobs.filter((j) => j.status === "completed");
  const totalEarned = completedJobs.reduce((sum, j) => {
    const amount = Number.parseFloat(j.amount) || 0;
    return sum + amount;
  }, 0);

  // Calculate average rating
  const ratings = completedJobs
    .filter((j) => j.rating !== undefined)
    .map((j) => j.rating || 0);
  const avgRating =
    ratings.length > 0
      ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1)
      : "N/A";

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
      <CardHeader>
        <CardTitle className="text-pretty">Your Student Profile</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Stats Grid */}
        <div className="grid gap-4 sm:grid-cols-4">
          <div className="rounded-lg border p-3 text-center">
            <p className="text-2xl font-bold text-primary">{totalJobsTaken}</p>
            <p className="text-xs text-muted-foreground">Jobs Taken</p>
          </div>
          <div className="rounded-lg border p-3 text-center">
            <p className="text-2xl font-bold text-primary">
              {completedJobs.length}
            </p>
            <p className="text-xs text-muted-foreground">Completed</p>
          </div>
          <div className="rounded-lg border p-3 text-center">
            <p className="text-2xl font-bold text-primary">
              ₹{totalEarned.toFixed(0)}
            </p>
            <p className="text-xs text-muted-foreground">Total Earned</p>
          </div>
          <div className="rounded-lg border p-3 text-center">
            <div className="flex items-center justify-center gap-1">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              <p className="text-2xl font-bold text-primary">{avgRating}</p>
            </div>
            <p className="text-xs text-muted-foreground">Avg Rating</p>
          </div>
        </div>

        {/* Jobs List */}
        <div className="space-y-3">
          <h3 className="font-semibold">Your Jobs</h3>
          {studentJobs.length === 0 ? (
            <p className="text-sm text-muted-foreground">No jobs taken yet.</p>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {studentJobs.map((job) => (
                <div
                  key={job.id}
                  className="rounded-lg border p-3 space-y-2 bg-background/50"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-medium text-sm">{job.jobType}</p>
                      <p className="text-xs text-muted-foreground">
                        {job.location}
                      </p>
                    </div>
                    <Badge
                      variant={
                        job.status === "completed" ? "default" : "secondary"
                      }
                      className="capitalize"
                    >
                      {job.status}
                    </Badge>
                  </div>
                  <p className="text-xs">{job.description}</p>
                  <div className="grid gap-2 text-xs sm:grid-cols-2">
                    <p>
                      <strong>Owner:</strong> {job.ownerName}
                    </p>
                    <p>
                      <strong>Phone:</strong> {job.phone}
                    </p>
                    <p>
                      <strong>Address:</strong> {job.address}
                    </p>
                    <p>
                      <strong>Duration:</strong> {job.duration}
                    </p>
                    <p>
                      <strong>Amount:</strong> ₹{job.amount}
                    </p>
                    {job.status === "completed" && (
                      <p>
                        <strong>Earned:</strong> ₹{job.amount}
                      </p>
                    )}
                  </div>
                  {job.rating !== undefined && (
                    <div className="rounded bg-amber-50 p-2 dark:bg-amber-950/20">
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3 w-3 ${
                              i < (job.rating || 0)
                                ? "fill-amber-400 text-amber-400"
                                : "text-muted-foreground"
                            }`}
                          />
                        ))}
                        <span className="text-xs font-medium">
                          {job.rating}/5
                        </span>
                      </div>
                      {job.ratingComment && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {job.ratingComment}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
