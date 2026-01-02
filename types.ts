
export interface Disease {
  name: string;
  description?: string;
  severity?: 'low' | 'moderate' | 'high';
  required_symptoms: string[];
  optional_symptoms?: string[];
  exclusions?: string[];
}

export interface Rule {
  rule_id: string;
  fol_rule: string;
}

export interface KnowledgeBase {
  symptoms: string[];
  diseases: Disease[];
  rules: Rule[];
}

export enum InferenceMode {
  FORWARD = 'Forward',
  BACKWARD = 'Backward'
}

export type StepType = 'FACT' | 'RULE' | 'UNIFY' | 'CONCLUDE' | 'INFO';

export interface ReasoningStep {
  type: StepType;
  text: string;
  detail?: string;
  status: 'success' | 'failure' | 'neutral';
}

export interface DiagnosisResult {
  diseaseName: string;
  description?: string;
  severity: string;
  confidence: number;
  matchedCount: number;
  missingCount: number;
  excludedCount: number;
  matchedSymptoms: string[];
  missingSymptoms: string[];
  excludedSymptoms: string[];
  reasoning: ReasoningStep[];
}
