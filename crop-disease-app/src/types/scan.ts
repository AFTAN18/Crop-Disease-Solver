export type Severity = "critical" | "high" | "medium" | "low";

export interface Prevention {
  id: string;
  type: "cultural" | "chemical" | "biological" | "mechanical";
  title: string;
  description: string;
  icon: string;
}

export interface TreatmentStep {
  step: number;
  title: string;
  description: string;
  duration?: string;
}

export interface ScanResult {
  id: string;
  user_id: string;
  image_url: string;
  disease_name: string;
  severity: Severity;
  confidence: number;
  description: string;
  crop_type: string;
  preventions: Prevention[];
  treatment_steps: TreatmentStep[];
  created_at: string;
}

export interface ScanSummary {
  id: string;
  image_url: string;
  disease_name: string;
  severity: Severity;
  confidence: number;
  crop_type: string;
  created_at: string;
}
