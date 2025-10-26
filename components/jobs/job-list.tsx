"use client";

import { useAppState } from "@/components/state/app-state";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useMemo, useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Star } from "lucide-react";

// string similarity helpers for manual location matching
function _norm(s: string) {
  return (s || "").toLowerCase().trim();
}
function _lev(a: string, b: string) {
  const s = _norm(a),
    t = _norm(b);
  const m = s.length,
    n = t.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp = Array.from({ length: m + 1 }, () =>
    new Array<number>(n + 1).fill(0)
  );
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}
function scoreLocationMatch(jobLoc: string, query: string) {
  const a = _norm(jobLoc);
  const q = _norm(query);
  if (!q) return 0;
  if (a === q) return 100;
  if (a.startsWith(q)) return 92;
  if (a.includes(q)) return 84;
  const d = _lev(a, q);
  const maxLen = Math.max(a.length, q.length) || 1;
  const sim = 1 - d / maxLen; // 0..1
  return Math.round(sim * 70); // scale to 0..70
}

export default function JobList({ mode }: { mode: "provider" | "student" }) {
  const { jobs, currentUser, takeJob, completeJob, rateJob } = useAppState();

  const visible = [...jobs].sort((a, b) => b.createdAt - a.createdAt);

  const [sortByLocation, setSortByLocation] = useState<"none" | "asc" | "desc">(
    "none"
  );
  const [locationQuery, setLocationQuery] = useState("");
  const [nearestJobId, setNearestJobId] = useState<string | null>(null);
  const [ratingJobId, setRatingJobId] = useState<string | null>(null);
  const [ratingValue, setRatingValue] = useState(5);
  const [ratingComment, setRatingComment] = useState("");

  function onFindNearestByName() {
    if (!locationQuery.trim()) {
      alert(
        "Enter a location name to find the nearest job by name (e.g., 'Delhi' or 'Andheri, Mumbai')."
      );
      return;
    }
    // compute best match across visible jobs
    let bestId: string | null = null;
    let bestScore = -1;
    for (const j of visible) {
      const s = scoreLocationMatch(j.location || "", locationQuery);
      if (s > bestScore) {
        bestScore = s;
        bestId = j.id;
      }
    }
    setNearestJobId(bestId);
  }

  function onSubmitRating() {
    if (ratingJobId) {
      rateJob(ratingJobId, ratingValue, ratingComment);
      setRatingJobId(null);
      setRatingValue(5);
      setRatingComment("");
    }
  }

  const list = useMemo(() => {
    const base = [...visible];
    if (locationQuery.trim()) {
      base.sort((a, b) => {
        const sa = scoreLocationMatch(a.location || "", locationQuery);
        const sb = scoreLocationMatch(b.location || "", locationQuery);
        return sb - sa;
      });
      return base;
    }
    if (sortByLocation === "asc") {
      base.sort((a, b) =>
        (a.location || "").localeCompare(b.location || "", undefined, {
          sensitivity: "base",
        })
      );
    } else if (sortByLocation === "desc") {
      base.sort((a, b) =>
        (b.location || "").localeCompare(a.location || "", undefined, {
          sensitivity: "base",
        })
      );
    }
    return base;
  }, [visible, locationQuery, sortByLocation]);

  return (
    <div className="space-y-4">
      {mode === "student" && (
        <>
          <div className="grid gap-3 rounded-lg border p-3 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="manual-location">
                Find nearest job by location name
              </Label>
              <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
                <Input
                  id="manual-location"
                  placeholder="Type a place name, e.g. 'Andheri, Mumbai' or 'Delhi'"
                  value={locationQuery}
                  onChange={(e) => setLocationQuery(e.target.value)}
                />
                <Button type="button" onClick={onFindNearestByName}>
                  Find nearest
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                We’ll match job locations by name (no GPS needed) and highlight
                the best match.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="sort-location">Sort by location</Label>
              <select
                id="sort-location"
                className="h-9 w-full rounded-md border bg-background px-3 text-sm"
                value={sortByLocation}
                onChange={(e) =>
                  setSortByLocation(e.target.value as "none" | "asc" | "desc")
                }
              >
                <option value="none">None</option>
                <option value="asc">A → Z</option>
                <option value="desc">Z → A</option>
              </select>
              <p className="text-xs text-muted-foreground">
                Tip: Clear location names help students find jobs quickly (e.g.,
                "Mumbai - Andheri").
              </p>
            </div>
          </div>
        </>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {list.length === 0 && (
          <p className="text-sm text-muted-foreground">No jobs yet.</p>
        )}
        {list.map((job) => {
          const isOwner = job.createdByEmail === currentUser?.email;
          const isAssignee = job.assignedToEmail === currentUser?.email;
          const statusVariant =
            job.status === "open"
              ? "default"
              : job.status === "taken"
              ? "secondary"
              : "outline";
          const isNearest = job.id === nearestJobId;

          return (
            <Card
              key={job.id}
              className={`transition hover:shadow-sm hover:border-primary/60 ${
                isNearest ? "border-primary ring-1 ring-primary/60" : ""
              }`}
            >
              <CardHeader className="flex flex-row items-start justify-between gap-2">
                <CardTitle className="text-pretty">{job.jobType}</CardTitle>
                <div className="flex items-center gap-2">
                  {isNearest && <Badge variant="default">Best match</Badge>}
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-sm">{job.description}</p>
                <p className="text-sm">
                  <strong>Owner:</strong> {job.ownerName}
                </p>
                <p className="text-sm">
                  <strong>Location:</strong> {job.location}
                </p>
                <p className="text-sm">
                  <strong>Duration:</strong> {job.duration}
                </p>
                <p className="text-sm">
                  <strong>Amount:</strong> {job.amount}
                </p>
                <div className="flex items-center gap-2">
                  <strong className="text-sm">Status:</strong>
                  <Badge variant={statusVariant as any} className="capitalize">
                    {job.status}
                  </Badge>
                </div>
                {mode === "provider" && isOwner && job.assignedToEmail && (
                  <p className="text-sm">
                    <strong>Assigned to:</strong> {job.assignedToEmail}
                  </p>
                )}
              </CardContent>
              <CardFooter className="flex gap-2 flex-wrap">
                {mode === "student" && job.status === "open" && (
                  <Button onClick={() => takeJob(job.id, currentUser!.email)}>
                    Take Job
                  </Button>
                )}
                {mode === "student" && isAssignee && job.status === "taken" && (
                  <Button
                    variant="secondary"
                    onClick={() => completeJob(job.id, currentUser!.email)}
                  >
                    Mark Completed
                  </Button>
                )}
                {mode === "provider" &&
                  isOwner &&
                  job.status === "completed" &&
                  !job.rating && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setRatingJobId(job.id)}
                    >
                      Rate Student
                    </Button>
                  )}
                {mode === "provider" && isOwner && job.rating && (
                  <div className="flex items-center gap-1 text-xs">
                    <span className="font-medium">Rated:</span>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3 w-3 ${
                          i < job.rating!
                            ? "fill-amber-400 text-amber-400"
                            : "text-muted-foreground"
                        }`}
                      />
                    ))}
                  </div>
                )}
                {mode === "provider" && isOwner && (
                  <span className="text-xs text-muted-foreground">
                    You{" "}
                    {job.status === "open"
                      ? "posted"
                      : job.status === "taken"
                      ? "have a taker"
                      : "completed"}{" "}
                    this job
                  </span>
                )}
              </CardFooter>
            </Card>
          );
        })}
      </div>

      {ratingJobId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-sm">
            <CardHeader>
              <CardTitle>Rate Student</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Rating (1-5 stars)</Label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setRatingValue(star)}
                      className="transition hover:scale-110"
                    >
                      <Star
                        className={`h-6 w-6 ${
                          star <= ratingValue
                            ? "fill-amber-400 text-amber-400"
                            : "text-muted-foreground"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="comment">Comment (optional)</Label>
                <Input
                  id="comment"
                  placeholder="Great work! Very professional..."
                  value={ratingComment}
                  onChange={(e) => setRatingComment(e.target.value)}
                />
              </div>
            </CardContent>
            <CardFooter className="flex gap-2">
              <Button variant="outline" onClick={() => setRatingJobId(null)}>
                Cancel
              </Button>
              <Button onClick={onSubmitRating}>Submit Rating</Button>
            </CardFooter>
          </Card>
        </div>
      )}
    </div>
  );
}
