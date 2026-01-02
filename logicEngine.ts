
import { KnowledgeBase, Disease, Rule, DiagnosisResult, ReasoningStep, StepType } from './types';

export const parseFOLRule = (folString: string) => {
  const parts = folString.split('→');
  if (parts.length !== 2) return null;
  const premisePart = parts[0].trim();
  const conclusionPart = parts[1].trim();
  const symptomMatches = premisePart.matchAll(/HasSymptom\(Patient,\s*([^)]+)\)/g);
  const premises = Array.from(symptomMatches).map(m => m[1].trim());
  const diseaseMatch = conclusionPart.match(/Disease\(Patient,\s*([^)]+)\)/);
  const conclusion = diseaseMatch ? diseaseMatch[1].trim() : null;
  return { premises, conclusion };
};

export const runInference = (
  kb: KnowledgeBase,
  selectedSymptoms: string[],
  mode: 'Forward' | 'Backward'
): DiagnosisResult[] => {
  const results: DiagnosisResult[] = [];
  const symptomsSet = new Set(selectedSymptoms);

  // We iterate through all diseases to provide "potential" matches as shown in the UI
  for (const disease of kb.diseases) {
    const reasoning: ReasoningStep[] = [];
    const matched: string[] = [];
    const missing: string[] = [];
    const excluded: string[] = [];

    reasoning.push({ 
      type: 'FACT', 
      text: 'Assert known symptoms [From User Input]', 
      detail: `Symptoms: ${selectedSymptoms.join(', ') || 'None'}`,
      status: 'neutral' 
    });

    // Find rules for this disease
    const relevantRules = kb.rules.filter(r => parseFOLRule(r.fol_rule)?.conclusion === disease.name);
    
    let isConfirmed = false;
    
    for (const rule of relevantRules) {
      const parsed = parseFOLRule(rule.fol_rule);
      if (!parsed) continue;

      reasoning.push({ 
        type: 'RULE', 
        text: `Checking Rule ${rule.rule_id}`, 
        detail: rule.fol_rule,
        status: 'neutral'
      });

      let ruleMatchedCount = 0;
      parsed.premises.forEach(p => {
        const has = symptomsSet.has(p);
        if (has) {
          matched.push(p);
          ruleMatchedCount++;
          reasoning.push({ type: 'UNIFY', text: `Unify: HasSymptom(Patient, ${p})`, detail: 'Match Found', status: 'success' });
        } else {
          missing.push(p);
          reasoning.push({ type: 'UNIFY', text: `Check: HasSymptom(Patient, ${p})`, detail: 'Missing', status: 'failure' });
        }
      });

      // Exclusions
      disease.exclusions?.forEach(exc => {
        if (symptomsSet.has(exc)) {
          excluded.push(exc);
          reasoning.push({ type: 'RULE', text: `Exclusion: Patient has ${exc}`, detail: `Excludes ${disease.name}`, status: 'failure' });
        }
      });

      const allPremisesMet = ruleMatchedCount === parsed.premises.length;
      const noExclusions = excluded.length === 0;

      if (allPremisesMet && noExclusions) {
        isConfirmed = true;
        reasoning.push({ type: 'CONCLUDE', text: `Conclude: Disease(Patient, ${disease.name})`, detail: 'FOL Satisfied', status: 'success' });
      } else {
        reasoning.push({ type: 'CONCLUDE', text: `Insufficient evidence for ${disease.name}`, detail: 'Premises not met or Excluded', status: 'failure' });
      }
    }

    // Only show results if there's at least one match or we are in a mode that allows partials (like the UI suggests)
    const confidence = Math.round((matched.length / Math.max(1, disease.required_symptoms.length)) * 100);
    
    if (matched.length > 0 || isConfirmed) {
      results.push({
        diseaseName: disease.name,
        description: disease.description || `Potential case of ${disease.name}.`,
        severity: disease.severity || 'moderate',
        confidence: isConfirmed ? 100 : Math.min(99, confidence),
        matchedCount: matched.length,
        missingCount: missing.length,
        excludedCount: excluded.length,
        matchedSymptoms: [...new Set(matched)],
        missingSymptoms: [...new Set(missing)],
        excludedSymptoms: [...new Set(excluded)],
        reasoning
      });
    }
  }

  return results.sort((a, b) => b.confidence - a.confidence);
};
