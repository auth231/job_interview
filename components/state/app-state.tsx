"use client";

import type React from "react";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { nanoid } from "nanoid";

type User = {
  id: string;
  name: string;
  email: string;
  password?: string; // plaintext for demo only
};

type Job = {
  id: string;
  ownerName: string;
  phone: string;
  address: string;
  jobType: string;
  description: string;
  location: string;
  duration: string;
  amount: string;
  createdByEmail: string;
  assignedToEmail?: string;
  status: "open" | "taken" | "completed";
  createdAt: number;
  rating?: number; // 0-5 stars
  ratingComment?: string;
};

type AppState = {
  currentUser: User | null;
  users: User[];
  jobs: Job[];
  signInWithGoogle: (u: { email: string; name: string }) => Promise<void>;
  signUpWithPassword: (u: {
    name: string;
    email: string;
    password: string;
  }) => Promise<void>;
  signInWithPassword: (u: {
    email: string;
    password: string;
  }) => Promise<boolean>;
  signOut: () => void;
  addJob: (
    j: Omit<Job, "id" | "createdAt" | "status" | "createdByEmail">
  ) => void;
  takeJob: (jobId: string, studentEmail: string) => void;
  completeJob: (jobId: string, studentEmail: string) => void;
  rateJob: (jobId: string, rating: number, comment: string) => void;
};

const AppStateCtx = createContext<AppState | null>(null);

const USERS_KEY = "jobapp_users";
const SESSION_KEY = "jobapp_session";
const JOBS_KEY = "jobapp_jobs";

function read<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write<T>(key: string, val: T) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {}
}

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = useState<User[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // hydrate
  useEffect(() => {
    setUsers(read<User[]>(USERS_KEY, []));
    setJobs(read<Job[]>(JOBS_KEY, []));
    setCurrentUser(read<User | null>(SESSION_KEY, null));
    setHydrated(true);
  }, []);

  // persist
  useEffect(() => {
    if (!hydrated) return;
    write(USERS_KEY, users);
  }, [users, hydrated]);
  useEffect(() => {
    if (!hydrated) return;
    write(JOBS_KEY, jobs);
  }, [jobs, hydrated]);
  useEffect(() => {
    if (!hydrated) return;
    write(SESSION_KEY, currentUser);
  }, [currentUser, hydrated]);

  const api = useMemo<AppState>(() => {
    return {
      currentUser,
      users,
      jobs,
      async signInWithGoogle({ email, name }) {
        // If user exists, sign in; else create minimal account
        const existing = users.find(
          (u) => u.email.toLowerCase() === email.toLowerCase()
        );
        if (existing) {
          setCurrentUser(existing);
          return;
        }
        const user: User = { id: nanoid(), name, email };
        setUsers((prev) => [...prev, user]);
        setCurrentUser(user);
      },
      async signUpWithPassword({ name, email, password }) {
        const exists = users.some(
          (u) => u.email.toLowerCase() === email.toLowerCase()
        );
        if (!exists) {
          const user: User = { id: nanoid(), name, email, password };
          setUsers((prev) => [...prev, user]);
          setCurrentUser(user);
        } else {
          // If user already exists with Google-only, update password
          setUsers((prev) =>
            prev.map((u) =>
              u.email.toLowerCase() === email.toLowerCase()
                ? { ...u, name, password }
                : u
            )
          );
          const updated = users.find(
            (u) => u.email.toLowerCase() === email.toLowerCase()
          );
          setCurrentUser(updated || null);
        }
      },
      async signInWithPassword({ email, password }) {
        const match = users.find(
          (u) =>
            u.email.toLowerCase() === email.toLowerCase() &&
            u.password === password
        );
        if (match) {
          setCurrentUser(match);
          return true;
        }
        return false;
      },
      signOut() {
        setCurrentUser(null);
      },
      addJob(fields) {
        if (!currentUser) return;
        const job: Job = {
          id: nanoid(),
          ownerName: fields.ownerName,
          phone: fields.phone,
          address: fields.address,
          jobType: fields.jobType,
          description: fields.description,
          location: fields.location,
          duration: fields.duration,
          amount: fields.amount,
          createdByEmail: currentUser.email,
          assignedToEmail: undefined,
          status: "open",
          createdAt: Date.now(),
        };
        setJobs((prev) => [job, ...prev]);
      },
      takeJob(jobId, studentEmail) {
        setJobs((prev) =>
          prev.map((j) =>
            j.id === jobId && j.status === "open"
              ? { ...j, status: "taken", assignedToEmail: studentEmail }
              : j
          )
        );
      },
      completeJob(jobId, studentEmail) {
        setJobs((prev) =>
          prev.map((j) =>
            j.id === jobId && j.assignedToEmail === studentEmail
              ? { ...j, status: "completed" }
              : j
          )
        );
      },
      rateJob(jobId, rating, comment) {
        setJobs((prev) =>
          prev.map((j) =>
            j.id === jobId && j.createdByEmail === currentUser?.email
              ? {
                  ...j,
                  rating: Math.max(0, Math.min(5, rating)),
                  ratingComment: comment,
                }
              : j
          )
        );
      },
    };
  }, [currentUser, users, jobs]);

  return <AppStateCtx.Provider value={api}>{children}</AppStateCtx.Provider>;
}

export function useAppState() {
  const ctx = useContext(AppStateCtx);
  if (!ctx) throw new Error("useAppState must be used within AppStateProvider");
  return ctx;
}
