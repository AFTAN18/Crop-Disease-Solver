"use client";

import { useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { uploadAndAnalyze } from "@/lib/api";
import {
  Upload,
  ImageIcon,
  X,
  ScanLine,
  CheckCircle2,
  Loader2,
  CloudUpload,
} from "lucide-react";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

type Step =
  | "idle"
  | "uploading"
  | "analyzing"
  | "fetching"
  | "done"
  | "error";

const progressSteps = [
  { key: "uploading", label: "Uploading image", icon: CloudUpload },
  { key: "analyzing", label: "Running AI diagnosis", icon: ScanLine },
  { key: "fetching", label: "Fetching recommendations", icon: CheckCircle2 },
];

export default function ScanNewPage() {
  const router = useRouter();
  const supabase = createClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [step, setStep] = useState<Step>("idle");
  const [currentProgress, setCurrentProgress] = useState(0);

  const handleFile = (f: File) => {
    if (!f.type.startsWith("image/")) {
      toast.error("Please upload an image file (JPG, PNG, WEBP)");
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      toast.error("File size must be under 10MB");
      return;
    }
    setFile(f);
    const url = URL.createObjectURL(f);
    setPreview(url);
    setStep("idle");
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) handleFile(dropped);
  }, []);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => setIsDragOver(false);

  const handleSubmit = async () => {
    if (!file) {
      toast.error("Please select an image first");
      return;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      toast.error("Please sign in to scan crops");
      router.push("/auth/login");
      return;
    }

    try {
      // Step 1: Uploading
      setStep("uploading");
      setCurrentProgress(1);
      await new Promise((r) => setTimeout(r, 600));

      // Step 2: Analyzing
      setStep("analyzing");
      setCurrentProgress(2);

      const result = await uploadAndAnalyze(file, user.id);

      // Step 3: Fetching
      setStep("fetching");
      setCurrentProgress(3);
      await new Promise((r) => setTimeout(r, 400));

      setStep("done");
      toast.success("Diagnosis complete!");

      setTimeout(() => {
        router.push(`/scan/${result.id}`);
      }, 600);
    } catch (err: unknown) {
      setStep("error");
      const message =
        err instanceof Error ? err.message : "Analysis failed. Please try again.";
      toast.error(message);
      setTimeout(() => setStep("idle"), 2000);
    }
  };

  const clearImage = () => {
    setFile(null);
    setPreview(null);
    setStep("idle");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const isLoading = ["uploading", "analyzing", "fetching"].includes(step);

  return (
    <div className="min-h-screen bg-[#0a0f0d] pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass border border-green-500/20 text-xs text-green-400 font-medium mb-4">
            <ScanLine className="w-3.5 h-3.5" />
            AI Crop Disease Scanner
          </div>
          <h1 className="text-3xl font-black text-white mb-2">
            Upload Crop Image
          </h1>
          <p className="text-green-100/50">
            Take a clear photo of the affected crop part and upload it for
            instant AI diagnosis.
          </p>
        </div>

        {/* Upload area */}
        {!preview ? (
          <div
            id="upload-dropzone"
            className={cn(
              "upload-zone rounded-2xl p-12 text-center cursor-pointer transition-all",
              isDragOver && "drag-over"
            )}
            onClick={() => fileInputRef.current?.click()}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
              }}
            />
            <div
              className={cn(
                "w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center transition-all",
                isDragOver
                  ? "bg-green-500/25 border border-green-400/50"
                  : "bg-green-500/10 border border-green-500/20"
              )}
            >
              <Upload
                className={cn(
                  "w-8 h-8 transition-colors",
                  isDragOver ? "text-green-300" : "text-green-400/60"
                )}
              />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">
              {isDragOver ? "Drop your image here" : "Drag & drop an image"}
            </h3>
            <p className="text-sm text-green-100/40 mb-4">
              or click to browse files
            </p>
            <div className="flex items-center justify-center gap-2 text-xs text-green-100/30">
              <ImageIcon className="w-3.5 h-3.5" />
              JPG, PNG, WEBP — up to 10MB
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Preview */}
            <div className="relative glass rounded-2xl border border-green-500/20 overflow-hidden">
              <div className="aspect-video relative">
                <Image
                  src={preview}
                  alt="Crop preview"
                  fill
                  className="object-contain"
                />
              </div>
              {!isLoading && (
                <button
                  id="clear-image-btn"
                  onClick={clearImage}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 backdrop-blur-sm border border-white/10 flex items-center justify-center text-white/70 hover:text-white hover:bg-black/80 transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              {/* Image info bar */}
              <div className="px-4 py-3 flex items-center justify-between border-t border-green-500/10">
                <div className="flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-green-400/60" />
                  <span className="text-sm text-green-100/60 truncate max-w-[200px]">
                    {file?.name}
                  </span>
                </div>
                <span className="text-xs text-green-100/30">
                  {file ? (file.size / (1024 * 1024)).toFixed(2) : 0} MB
                </span>
              </div>
            </div>

            {/* Loading progress */}
            {isLoading && (
              <div className="glass rounded-2xl border border-green-500/20 p-6">
                <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                  <Loader2 className="w-4 h-4 text-green-400 animate-spin" />
                  Analyzing your crop...
                </h3>
                <div className="space-y-3">
                  {progressSteps.map((s, idx) => {
                    const isActive = s.key === step;
                    const isDone = idx + 1 < currentProgress;
                    return (
                      <div
                        key={s.key}
                        className={cn(
                          "flex items-center gap-3 p-3 rounded-xl transition-all step-appear",
                          isActive && "bg-green-500/10 border border-green-500/20",
                          isDone && "opacity-60"
                        )}
                        style={{ animationDelay: `${idx * 0.1}s` }}
                      >
                        <div
                          className={cn(
                            "w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0",
                            isDone
                              ? "bg-green-500 text-white"
                              : isActive
                              ? "bg-green-500/20 border border-green-500/40"
                              : "bg-green-500/5 border border-green-500/10"
                          )}
                        >
                          {isDone ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : isActive ? (
                            <Loader2 className="w-3.5 h-3.5 text-green-400 animate-spin" />
                          ) : (
                            <span className="text-xs text-green-500/30 font-bold">
                              {idx + 1}
                            </span>
                          )}
                        </div>
                        <span
                          className={cn(
                            "text-sm font-medium",
                            isActive
                              ? "text-green-300"
                              : isDone
                              ? "text-green-400"
                              : "text-green-100/30"
                          )}
                        >
                          {s.label}
                        </span>
                        {isActive && (
                          <span className="ml-auto text-xs text-green-400/60 animate-pulse">
                            In progress...
                          </span>
                        )}
                        {isDone && (
                          <span className="ml-auto text-xs text-green-400/60">
                            Done
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Submit */}
            {!isLoading && (
              <div className="flex gap-3">
                <button
                  onClick={clearImage}
                  className="flex-1 py-3 px-4 rounded-xl border border-green-500/20 text-green-100/60 text-sm font-medium hover:bg-green-500/5 transition-all"
                >
                  Change Image
                </button>
                <button
                  id="submit-scan-btn"
                  onClick={handleSubmit}
                  className="flex-2 flex items-center justify-center gap-2 py-3 px-8 rounded-xl bg-green-500 text-white font-semibold text-sm hover:bg-green-400 transition-all glow-green-sm"
                >
                  <ScanLine className="w-4 h-4" />
                  Analyze Crop
                </button>
              </div>
            )}
          </div>
        )}

        {/* Tips */}
        <div className="mt-8 glass rounded-xl border border-green-500/10 p-5">
          <h4 className="text-sm font-bold text-white mb-3">
            📸 Tips for better results
          </h4>
          <ul className="space-y-1.5 text-sm text-green-100/50">
            <li>• Capture the affected leaf, stem, or fruit clearly</li>
            <li>• Use natural lighting for best color accuracy</li>
            <li>• Make sure the image is in focus and not blurry</li>
            <li>• Include both healthy and affected parts if possible</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
