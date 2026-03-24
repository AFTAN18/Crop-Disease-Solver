import { getScanById } from "@/lib/api";
import { notFound } from "next/navigation";
import { ScanResultClient } from "./scan-result-client";
import type { Metadata } from "next";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const scan = await getScanById(id);
  if (!scan) return { title: "Scan Not Found — CropGuard AI" };
  return {
    title: `${scan.disease_name} — CropGuard AI`,
    description: `${scan.crop_type} scan: ${scan.disease_name} detected with ${scan.confidence}% confidence.`,
  };
}

export default async function ScanResultPage({ params }: PageProps) {
  const { id } = await params;
  const scan = await getScanById(id);
  if (!scan) notFound();
  return <ScanResultClient scan={scan} />;
}
