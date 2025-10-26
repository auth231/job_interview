"use client";

import type React from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useAppState } from "@/components/state/app-state";
import { useState } from "react";

export default function ProviderForm() {
  const { addJob } = useAppState();
  const [loading, setLoading] = useState(false);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);

    const rawLocation = String(form.get("location") || "").trim();
    const payload = {
      ownerName: String(form.get("ownerName") || "").trim(),
      phone: String(form.get("phone") || "").trim(),
      address: String(form.get("address") || "").trim(),
      jobType: String(form.get("jobType") || "").trim(),
      description: String(form.get("description") || "").trim(),
      location: rawLocation,
      duration: String(form.get("duration") || "").trim(),
      amount: String(form.get("amount") || "").trim(),
    };
    setLoading(true);
    addJob(payload);
    e.currentTarget.reset();
    setLoading(false);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Post a Job</CardTitle>
        <p className="text-sm text-muted-foreground">
          Share details so students can quickly understand the work.
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="ownerName">Owner Name</Label>
            <Input id="ownerName" name="ownerName" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" name="phone" type="tel" required />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="address">Address</Label>
            <Input id="address" name="address" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="jobType">Job Type</Label>
            <Input
              id="jobType"
              name="jobType"
              placeholder="e.g. Data entry"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              name="location"
              placeholder='e.g. "Mumbai - Andheri" or "City, Country"'
              required
            />
            <p className="text-xs text-muted-foreground">
              Use clear location names so students can find jobs by typing a
              place (no GPS needed).
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="duration">Duration</Label>
            <Input
              id="duration"
              name="duration"
              placeholder="e.g. 2 weeks"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="amount">Amount Paid</Label>
            <Input id="amount" name="amount" placeholder="$500" required />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="description">Job Description</Label>
            <Textarea
              id="description"
              name="description"
              className="min-h-28"
              required
            />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Posting..." : "Post Job"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
