import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Normalize and tokenize location string for matching
function normalizeLocation(str: string): string[] {
  return str.toLowerCase().replace(/[,.-]/g, " ").split(/\s+/).filter(Boolean);
}

// Calculate similarity score between two location strings
export function matchLocations(location1: string, location2: string): number {
  const tokens1 = new Set(normalizeLocation(location1));
  const tokens2 = new Set(normalizeLocation(location2));

  if (tokens1.size === 0 || tokens2.size === 0) return 0;

  let matches = 0;
  for (const token of tokens1) {
    if (tokens2.has(token)) matches++;
  }

  // Score based on overlap ratio
  return matches / Math.max(tokens1.size, tokens2.size);
}

// Find nearest job by location string similarity
export function findNearestJobs(
  jobs: Array<{ id: string; location: string }>,
  searchLocation: string
): Array<{ id: string; score: number }> {
  return jobs
    .map((job) => ({
      id: job.id,
      score: matchLocations(searchLocation, job.location),
    }))
    .sort((a, b) => b.score - a.score); // Sort by score descending
}

export function formatTimeAgo(timestamp: number): string {
  const now = Date.now();
  const seconds = Math.floor((now - timestamp) / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days} day${days === 1 ? "" : "s"} ago`;
  if (hours > 0) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  if (minutes > 0) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  return "just now";
}
