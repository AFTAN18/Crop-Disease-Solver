import { ScanResult, ScanSummary } from "@/types/scan";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

// Try to grab token. Only works smoothly on the client side in this utility.
// For robust server-side data fetching, it's better to pass the token explicitly.
const getAuthHeaders = async () => {
  if (typeof window !== "undefined") {
    // We dynamically import to avoid breaking server components
    const { createClient } = await import("@/lib/supabase/client");
    const supabase = createClient();
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    return token ? { Authorization: `Bearer ${token}` } : {};
  }
  return {};
};

export async function getScanHistory(userId: string): Promise<ScanSummary[]> {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${API_URL}/api/scans`, {
      headers,
      cache: "no-store",
    });
    if (!res.ok) throw new Error("Failed to fetch scans");
    return res.json();
  } catch {
    // Return mock data when API is unavailable
    return getMockScanHistory();
  }
}

export async function getScanById(id: string): Promise<ScanResult | null> {
  try {
    const headers = await getAuthHeaders();
    const res = await fetch(`${API_URL}/api/scans/${id}`, { 
      headers,
      cache: "no-store" 
    });
    if (!res.ok) throw new Error("Failed to fetch scan");
    return res.json();
  } catch {
    // Return mock data when API is unavailable
    return getMockScanResult(id);
  }
}

export async function uploadAndAnalyze(
  file: File,
  userId: string
): Promise<{ id: string }> {
  // We're specifically requested to do a 2-step process to trigger the analysis:
  // 1. POST /api/scans
  // 2. POST /api/scans/:id/analyze
  
  const headers = await getAuthHeaders();
  
  // Step 1. Upload scan
  const formData = new FormData();
  formData.append("file", file);

  const uploadRes = await fetch(`${API_URL}/api/scans`, {
    method: "POST",
    headers,
    body: formData,
  });

  if (!uploadRes.ok) {
    const err = await uploadRes.json().catch(() => ({}));
    throw new Error(err.error || "Upload failed");
  }

  const { id } = await uploadRes.json();

  // Step 2. Trigger analysis
  const analyzeRes = await fetch(`${API_URL}/api/scans/${id}/analyze`, {
    method: "POST",
    headers,
  });

  if (!analyzeRes.ok) {
    const err = await analyzeRes.json().catch(() => ({}));
    throw new Error(err.error || "Analysis failed");
  }

  return { id };
}

// -----------------------------------------------------------------------
// Mock data for UI development (when backend is unavailable)
// -----------------------------------------------------------------------
function getMockScanHistory(): ScanSummary[] {
  return [
    {
      id: "mock-1",
      image_url: "",
      disease_name: "Late Blight",
      severity: "critical",
      confidence: 94,
      crop_type: "Tomato",
      created_at: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    },
    {
      id: "mock-2",
      image_url: "",
      disease_name: "Powdery Mildew",
      severity: "medium",
      confidence: 87,
      crop_type: "Wheat",
      created_at: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
    },
    {
      id: "mock-3",
      image_url: "",
      disease_name: "Leaf Rust",
      severity: "high",
      confidence: 91,
      crop_type: "Corn",
      created_at: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
    },
    {
      id: "mock-4",
      image_url: "",
      disease_name: "Bacterial Blight",
      severity: "low",
      confidence: 78,
      crop_type: "Rice",
      created_at: new Date(Date.now() - 1000 * 60 * 60 * 120).toISOString(),
    },
    {
      id: "mock-5",
      image_url: "",
      disease_name: "Cercospora Leaf Spot",
      severity: "medium",
      confidence: 83,
      crop_type: "Soybean",
      created_at: new Date(Date.now() - 1000 * 60 * 60 * 168).toISOString(),
    },
    {
      id: "mock-6",
      image_url: "",
      disease_name: "Healthy Crop",
      severity: "low",
      confidence: 99,
      crop_type: "Pepper",
      created_at: new Date(Date.now() - 1000 * 60 * 60 * 200).toISOString(),
    },
  ];
}

function getMockScanResult(id: string): ScanResult {
  return {
    id,
    user_id: "mock-user",
    image_url: "",
    disease_name: "Late Blight",
    severity: "critical",
    confidence: 94,
    description:
      "Late blight is a devastating disease caused by the water mold Phytophthora infestans. It spreads rapidly in cool, moist conditions and can destroy an entire crop within days if left untreated. The disease appears as dark, water-soaked lesions on leaves, stems, and fruit.",
    crop_type: "Tomato",
    preventions: [
      {
        id: "p1",
        type: "cultural",
        title: "Improve Air Circulation",
        description:
          "Prune plant foliage to improve air circulation and reduce humidity around the plants. Space plants at least 18 inches apart.",
        icon: "🌿",
      },
      {
        id: "p2",
        type: "chemical",
        title: "Preventive Fungicide Spray",
        description:
          "Apply copper-based fungicide or chlorothalonil before disease onset, especially during periods of cool, wet weather.",
        icon: "🧪",
      },
      {
        id: "p3",
        type: "biological",
        title: "Use Resistant Varieties",
        description:
          "Plant blight-resistant tomato varieties such as Legend, Mountain Magic, or Defiant to reduce infection risk.",
        icon: "🌱",
      },
      {
        id: "p4",
        type: "mechanical",
        title: "Remove Infected Plant Material",
        description:
          "Immediately remove and destroy infected plant material. Do not compost affected leaves — burn or bag them.",
        icon: "🗑️",
      },
    ],
    treatment_steps: [
      {
        step: 1,
        title: "Isolate Infected Plants",
        description:
          "Immediately separate heavily infected plants from healthy ones to prevent spreading via spores.",
        duration: "Day 1",
      },
      {
        step: 2,
        title: "Apply Fungicide Treatment",
        description:
          "Apply mancozeb or copper oxychloride fungicide at label rates. Cover all foliage thoroughly, including the undersides of leaves.",
        duration: "Day 1–2",
      },
      {
        step: 3,
        title: "Remove Infected Tissue",
        description:
          "Carefully prune and dispose of infected leaves and stems. Disinfect pruning tools between cuts with 70% isopropyl alcohol.",
        duration: "Day 2–3",
      },
      {
        step: 4,
        title: "Repeat Application",
        description:
          "Repeat fungicide application every 7–10 days during wet, cool weather. Continue for 3–4 weeks.",
        duration: "Weeks 2–4",
      },
      {
        step: 5,
        title: "Monitor and Assess",
        description:
          "Monitor plant health daily. If disease persists after 2 weeks of treatment, consider removing severely infected plants.",
        duration: "Ongoing",
      },
    ],
    created_at: new Date().toISOString(),
  };
}
