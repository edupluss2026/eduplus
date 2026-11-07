"use client";
import { Suspense, use } from "react";
import { EduApp } from "@/apps/App";

export default function AppPage({ params }: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = use(params);
  return <Suspense fallback={<p className="loading">Loading the demo…</p>}><EduApp path={path} /></Suspense>;
}
