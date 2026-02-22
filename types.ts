export interface Violation {
  type: string;
  description: string;
  severity: string;
}

export interface DetectionResult {
  isSafe: boolean;
  violations: Violation[];
  confidence: number;
}
