
import React, { useState, useMemo } from 'react';
import { KnowledgeBase, InferenceMode, DiagnosisResult, ReasoningStep } from './types';
import { runInference } from './logicEngine';

// Default categories for better UI grouping as seen in the reference image
const CATEGORY_MAP: Record<string, string> = {
  'fever': 'General',
  'fatigue': 'General',
  'body aches': 'General',
  'chills': 'General',
  'cough': 'Respiratory',
  'sore throat': 'Respiratory',
  'runny nose': 'Respiratory',
  'shortness of breath': 'Respiratory',
  'sneezing': 'Respiratory',
  'congestion': 'Respiratory',
  'headache': 'Neurological',
  'dizziness': 'Neurological',
  'nausea': 'Gastrointestinal',
  'diarrhea': 'Gastrointestinal',
  'rash': 'Skin & Dermatological',
  'chest pain': 'Cardiovascular',
  'loss of taste': 'Sensory',
  'loss of smell': 'Sensory',
};

const App: React.FC = () => {
  const [kb, setKb] = useState<KnowledgeBase | null>(null);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [inferenceMode, setInferenceMode] = useState<InferenceMode>(InferenceMode.FORWARD);
  const [results, setResults] = useState<DiagnosisResult[]>([]);
  const [hasRun, setHasRun] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedTrace, setExpandedTrace] = useState<string | null>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        setKb(json);
        setHasRun(false);
        setResults([]);
        setSelectedSymptoms([]);
        setSearchTerm('');
      } catch (err) { 
        alert("Error parsing KB JSON. Please ensure it follows the correct format."); 
      }
    };
    reader.readAsText(file);
  };

  const toggleSymptom = (s: string) => {
    setSelectedSymptoms(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);
  };

  const handleInference = () => {
    if (!kb) return;
    const res = runInference(kb, selectedSymptoms, inferenceMode);
    setResults(res);
    setHasRun(true);
  };

  const filteredSymptoms = useMemo(() => {
    if (!kb) return [];
    return kb.symptoms.filter(s => s.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [kb, searchTerm]);

  // Group symptoms by category
  const groupedSymptoms = useMemo(() => {
    const groups: Record<string, string[]> = {};
    filteredSymptoms.forEach(s => {
      const cat = CATEGORY_MAP[s.toLowerCase()] || 'Other';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(s);
    });
    return groups;
  }, [filteredSymptoms]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && filteredSymptoms.length > 0) {
      toggleSymptom(filteredSymptoms[0]);
      setSearchTerm('');
    }
  };

  return (
    <div className="min-h-screen bg-[#f1f5f9] text-slate-800 p-4 lg:p-8">
      {/* 0. Project Title Header */}
      <div className="max-w-7xl mx-auto mb-6">
        <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
          Explainable Medical Diagnosis Chatbot Using <span className="text-teal-600">First-Order Logic (FOL)</span>
        </h1>
        <p className="text-slate-500 mt-2 font-medium">Data-driven reasoning and goal-driven inference engine.</p>
      </div>

      {/* 1. Educational Disclaimer */}
      <div className="max-w-7xl mx-auto bg-[#fffbeb] border border-[#fef3c7] rounded-lg p-4 mb-6 shadow-sm">
        <div className="flex items-start gap-3">
          <span className="text-[#d97706] text-xl">⚠️</span>
          <div>
            <h2 className="text-[#d97706] font-bold text-sm uppercase tracking-wide">Educational Disclaimer</h2>
            <p className="text-[#92400e] text-xs font-medium mt-1">This system is for educational and demonstration purposes ONLY.</p>
            <ul className="text-[#b45309] text-[11px] mt-2 space-y-1 list-disc list-inside">
              <li>It does NOT provide real medical advice or diagnosis.</li>
              <li>Do NOT use for medical emergencies - call emergency services.</li>
              <li>Always consult a qualified healthcare professional.</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          {/* Knowledge Base Upload Card */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
            <div className="flex items-center gap-2 mb-4">
              <span className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">📁</span>
              <h3 className="font-bold text-slate-700">Knowledge Base</h3>
            </div>
            <div className={`py-4 border-2 border-dashed rounded-lg text-center px-4 transition ${kb ? 'border-emerald-200 bg-emerald-50/30' : 'border-slate-200'}`}>
              <input type="file" onChange={handleFileUpload} className="hidden" id="kb-upload-top" />
              <label htmlFor="kb-upload-top" className="cursor-pointer text-xs font-bold text-teal-600 hover:underline block">
                {kb ? '✓ Knowledge Base Loaded (Change File)' : 'Upload JSON Knowledge Base'}
              </label>
            </div>
          </div>

          {/* Inference Method Card */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
            <div className="flex items-center gap-2 mb-4">
              <span className="p-1.5 bg-teal-50 text-teal-600 rounded-lg">🩺</span>
              <h3 className="font-bold text-slate-700">Inference Method</h3>
            </div>
            <div className="flex bg-slate-100 p-1 rounded-lg mb-4">
              <button 
                onClick={() => setInferenceMode(InferenceMode.FORWARD)}
                className={`flex-1 py-1.5 text-sm font-semibold rounded-md transition ${inferenceMode === InferenceMode.FORWARD ? 'bg-white shadow text-teal-600' : 'text-slate-500'}`}
              >
                Forward
              </button>
              <button 
                onClick={() => setInferenceMode(InferenceMode.BACKWARD)}
                className={`flex-1 py-1.5 text-sm font-semibold rounded-md transition ${inferenceMode === InferenceMode.BACKWARD ? 'bg-white shadow text-teal-600' : 'text-slate-500'}`}
              >
                Backward
              </button>
            </div>
            <div className="text-[11px] text-slate-500 bg-teal-50/50 p-3 rounded-lg border border-teal-100">
              <p className="font-bold text-teal-700 mb-1">
                {inferenceMode === InferenceMode.FORWARD ? '→ Forward Chaining Process:' : '← Backward Chaining Process:'}
              </p>
              {inferenceMode === InferenceMode.FORWARD 
                ? '1. Assert symptoms as facts. 2. Match facts against rule conditions. 3. Fire applicable rules. 4. Derive conclusions.'
                : '1. Set disease as goal. 2. Find rules that conclude goal. 3. Check if symptoms (sub-goals) exist as facts.'}
            </div>
          </div>

          {/* Select Symptoms Card */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 overflow-hidden">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <span className="p-1.5 bg-teal-50 text-teal-600 rounded-lg">🧬</span>
                <h3 className="font-bold text-slate-700">Select Your Symptoms</h3>
              </div>
              <button onClick={() => setSelectedSymptoms([])} className="text-[11px] text-slate-400 hover:text-teal-600 font-bold uppercase">Clear All</button>
            </div>
            
            <div className="space-y-4">
              {/* Search Bar - Always Active */}
              <div className="relative group">
                <input 
                  type="text" 
                  placeholder={kb ? "Search symptoms (e.g. fever, cough)..." : "Upload file to search symptoms..."}
                  value={searchTerm}
                  onKeyDown={handleKeyDown}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={`w-full pl-9 pr-8 py-2.5 text-xs border rounded-lg outline-none transition-all shadow-sm ${
                    searchTerm ? 'border-teal-400 ring-2 ring-teal-50' : 'border-slate-200 focus:border-teal-400'
                  }`}
                />
                <span className={`absolute left-3 top-3 text-xs transition-colors ${searchTerm ? 'text-teal-500' : 'text-slate-400'}`}>🔍</span>
                {searchTerm && (
                  <button 
                    onClick={() => setSearchTerm('')}
                    className="absolute right-2 top-2.5 p-0.5 text-slate-400 hover:text-slate-600"
                  >
                    ✕
                  </button>
                )}
              </div>

              {/* Selected List - Minimalist chips as seen in image */}
              {selectedSymptoms.length > 0 && (
                <div className="pb-2">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Selected ({selectedSymptoms.length})</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedSymptoms.map(s => (
                      <span key={s} className="px-2 py-1 bg-teal-600 text-white text-[10px] font-bold rounded-md flex items-center gap-1 shadow-sm">
                        {s}
                        <button onClick={() => toggleSymptom(s)} className="hover:text-teal-200">✕</button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="max-h-[350px] overflow-y-auto pr-2 space-y-4 scrollbar-thin scrollbar-thumb-slate-200">
                {!kb ? (
                  <div className="py-12 text-center">
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Symptoms list locked</p>
                    <p className="text-[10px] text-slate-300 mt-1 italic">Waiting for knowledge base upload...</p>
                  </div>
                ) : filteredSymptoms.length > 0 ? (
                  // Fix: Explicitly cast Object.entries to resolve 'unknown' map error on symptoms (line 227 relative to App component)
                  (Object.entries(groupedSymptoms) as [string, string[]][]).map(([category, symptoms]) => (
                    <div key={category} className="space-y-2">
                      <div className="flex items-center gap-2">
                        <div className="h-[1px] flex-1 bg-slate-100"></div>
                        <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-tighter shrink-0">{category}</h4>
                        <div className="h-[1px] flex-1 bg-slate-100"></div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {symptoms.map(s => (
                          <button
                            key={s}
                            onClick={() => toggleSymptom(s)}
                            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all border ${
                              selectedSymptoms.includes(s) 
                                ? 'bg-teal-600 text-white border-teal-600 shadow-md transform scale-[1.02]' 
                                : 'bg-white text-slate-600 border-slate-200 hover:border-teal-300 hover:bg-slate-50'
                            }`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-8 text-center bg-slate-50 rounded-lg border border-slate-100">
                    <p className="text-[11px] text-slate-400 italic">No matching symptoms found.</p>
                  </div>
                )}
              </div>

              {/* Run Diagnosis Button */}
              <button 
                onClick={handleInference}
                disabled={!kb}
                className={`w-full py-3.5 font-bold rounded-xl text-xs uppercase tracking-widest transition-all shadow-lg active:scale-[0.98] mt-4 ${
                  !kb 
                    ? 'bg-slate-300 text-slate-500 cursor-not-allowed shadow-none' 
                    : 'bg-teal-600 text-white shadow-teal-600/30 hover:bg-teal-700 hover:shadow-teal-700/40'
                }`}
              >
                {!kb ? 'Waiting for Knowledge Base...' : `Run Diagnosis (${selectedSymptoms.length} symptoms)`}
              </button>
            </div>
          </div>
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-700 flex items-center gap-2">
              <span className="text-teal-600">📋</span> Diagnosis Results
            </h2>
            {hasRun && (
              <div className="flex gap-2">
                 <span className="text-[10px] font-bold bg-teal-100 text-teal-700 px-2.5 py-1 rounded-full uppercase tracking-tighter">{inferenceMode} Mode</span>
              </div>
            )}
          </div>

          {!hasRun ? (
            <div className="bg-white rounded-2xl border-2 border-dashed border-slate-200 p-20 text-center shadow-sm">
              <div className="text-4xl opacity-20 mb-4 animate-pulse">🩺</div>
              <p className="text-slate-400 font-medium text-sm">Select symptoms and click "Run Diagnosis" to see logical conclusions.</p>
              {!kb && (
                <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-full border border-blue-100 text-[10px] font-bold uppercase">
                   Step 1: Upload Knowledge Base to Unlock Search
                </div>
              )}
            </div>
          ) : results.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm border border-orange-100 p-12 text-center">
              <div className="text-3xl mb-3">🔍</div>
              <h3 className="text-orange-800 font-bold mb-2">Diagnosis not available in the provided knowledge base.</h3>
              <p className="text-slate-500 text-sm">The current symptom combination does not satisfy any FOL rules in the KB.</p>
            </div>
          ) : (
            results.map((res, idx) => (
              <div key={res.diseaseName} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:border-teal-300 transition-colors group">
                <div className="p-6">
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center font-bold text-slate-500 border border-slate-200 group-hover:bg-teal-50 group-hover:text-teal-600 group-hover:border-teal-100 transition-colors">{idx + 1}</div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-lg font-bold text-slate-800 tracking-tight">{res.diseaseName}</h3>
                          <span className={`px-2 py-0.5 text-[9px] font-black uppercase rounded-md tracking-wider ${
                            res.severity === 'high' ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-orange-50 text-orange-600 border border-orange-100'
                          }`}>{res.severity}</span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1 font-medium">{res.description}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-black text-slate-800 tabular-nums">{res.confidence}%</div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Confidence</div>
                    </div>
                  </div>

                  {/* Indicators - Refined labels matching image */}
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="bg-emerald-50/40 p-3 rounded-xl border border-emerald-100 hover:bg-emerald-50 transition-colors">
                      <div className="flex justify-between items-center mb-1.5">
                        <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-tighter">Matched</span>
                        <span className="w-5 h-5 bg-emerald-100 text-emerald-700 rounded-md flex items-center justify-center text-[10px] font-black">{res.matchedCount}</span>
                      </div>
                      <p className="text-[10px] text-slate-500 leading-tight h-4 overflow-hidden text-ellipsis whitespace-nowrap">{res.matchedSymptoms.join(', ') || 'None'}</p>
                    </div>
                    <div className="bg-amber-50/40 p-3 rounded-xl border border-amber-100 hover:bg-amber-50 transition-colors">
                      <div className="flex justify-between items-center mb-1.5">
                        <span className="text-[10px] font-bold text-amber-700 uppercase tracking-tighter">Missing</span>
                        <span className="w-5 h-5 bg-amber-100 text-amber-700 rounded-md flex items-center justify-center text-[10px] font-black">{res.missingCount}</span>
                      </div>
                      <p className="text-[10px] text-slate-500 leading-tight h-4 overflow-hidden text-ellipsis whitespace-nowrap">{res.missingSymptoms.join(', ') || 'None'}</p>
                    </div>
                    <div className="bg-red-50/40 p-3 rounded-xl border border-red-100 hover:bg-red-50 transition-colors">
                      <div className="flex justify-between items-center mb-1.5">
                        <span className="text-[10px] font-bold text-red-700 uppercase tracking-tighter">Excluded</span>
                        <span className="w-5 h-5 bg-red-100 text-red-700 rounded-md flex items-center justify-center text-[10px] font-black">{res.excludedCount}</span>
                      </div>
                      <p className="text-[10px] text-slate-500 leading-tight h-4 overflow-hidden text-ellipsis whitespace-nowrap">{res.excludedSymptoms.join(', ') || 'None'}</p>
                    </div>
                  </div>

                  {/* Accordion Trace */}
                  <button 
                    onClick={() => setExpandedTrace(expandedTrace === res.diseaseName ? null : res.diseaseName)}
                    className="w-full flex items-center justify-center gap-2 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest hover:text-teal-600 transition-all border-t border-slate-50 pt-4"
                  >
                    <span>{expandedTrace === res.diseaseName ? 'Hide' : 'Show'} Explanation Trace</span>
                    <span className={`transition-transform duration-200 ${expandedTrace === res.diseaseName ? 'rotate-180' : ''}`}>▼</span>
                  </button>

                  {expandedTrace === res.diseaseName && (
                    <div className="mt-4 p-5 bg-[#f8fafc] rounded-xl border border-slate-200 space-y-5 shadow-inner">
                      <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 pb-2 border-b border-slate-100">
                        <span>Proof Steps (FOL Unification)</span>
                      </div>
                      {res.reasoning.map((step, sIdx) => (
                        <div key={sIdx} className="relative pl-7 pb-6 last:pb-2 border-l-2 border-slate-200 last:border-transparent">
                          <div className={`absolute -left-[10px] top-0 w-4 h-4 rounded-full border-2 bg-white flex items-center justify-center ${
                            step.status === 'success' ? 'border-emerald-500' : step.status === 'failure' ? 'border-red-400' : 'border-slate-400'
                          }`}>
                            <div className={`w-1.5 h-1.5 rounded-full ${
                              step.status === 'success' ? 'bg-emerald-500' : step.status === 'failure' ? 'bg-red-400' : 'bg-slate-400'
                            }`}></div>
                          </div>
                          <div className="flex flex-col gap-1.5">
                            <div className="flex items-center gap-3">
                              <span className={`text-[8px] font-black px-1.5 py-0.5 rounded-sm tracking-tighter shadow-sm ${
                                step.type === 'FACT' ? 'bg-teal-600 text-white' :
                                step.type === 'RULE' ? 'bg-blue-600 text-white' :
                                step.type === 'UNIFY' ? 'bg-amber-500 text-white' : 'bg-slate-700 text-white'
                              }`}>{step.type}</span>
                              <span className="text-xs font-bold text-slate-700">{step.text}</span>
                            </div>
                            <div className="bg-white px-3 py-2 border border-slate-100 rounded-lg text-[10px] font-mono text-slate-500 shadow-sm leading-relaxed">
                              {step.detail}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* System Architecture Section */}
      <div className="max-w-7xl mx-auto mt-12 mb-12 bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        <div className="flex items-center gap-3 mb-10">
          <span className="p-2.5 bg-slate-50 rounded-xl text-xl shadow-sm border border-slate-100 text-slate-600">🏛️</span>
          <div>
            <h3 className="text-lg font-bold text-slate-800 tracking-tight">System Architecture</h3>
            <p className="text-[11px] font-medium text-slate-400 uppercase tracking-widest">Explainable Medical Diagnosis using First-Order Logic</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16 relative">
          {/* Decorative connector lines for desktop */}
          <div className="hidden md:block absolute top-6 left-[25%] right-[25%] h-[2px] bg-slate-100 z-0"></div>
          
          <div className="text-center space-y-4 relative z-10">
            <div className="mx-auto w-14 h-14 bg-teal-50 text-teal-600 rounded-2xl flex items-center justify-center text-2xl shadow-sm border border-teal-100">🌐</div>
            <h4 className="font-bold text-slate-700 text-sm">Presentation Layer</h4>
            <p className="text-[11px] text-slate-500 px-6 leading-relaxed">React + TypeScript UI for symptom selection and reasoning trace display.</p>
          </div>
          <div className="text-center space-y-4 relative z-10">
            <div className="mx-auto w-14 h-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center text-2xl shadow-sm border border-blue-100">⚙️</div>
            <h4 className="font-bold text-slate-700 text-sm">Inference Engine</h4>
            <p className="text-[11px] text-slate-500 px-6 leading-relaxed">FOL Reasoning Core supporting Forward/Backward chaining & Unification.</p>
          </div>
          <div className="text-center space-y-4 relative z-10">
            <div className="mx-auto w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center text-2xl shadow-sm border border-emerald-100">🗄️</div>
            <h4 className="font-bold text-slate-700 text-sm">Knowledge Base</h4>
            <p className="text-[11px] text-slate-500 px-6 leading-relaxed">JSON Rule Repository containing symptoms, diseases, and Horn Clauses.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 pt-10 border-t border-slate-100">
          <div>
            <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] mb-5">FOL Predicates</h4>
            <div className="grid gap-2.5">
              {[
                ['HasSymptom(Patient, symptom)', 'Patient exhibits symptom'],
                ['HasDisease(Patient, disease)', 'Patient has disease'],
                ['SynonymOf(term1, term2)', 'term1 is synonymous with term2'],
                ['Excludes(disease, symptom)', 'Disease excludes symptom']
              ].map(([p, d]) => (
                <div key={p} className="flex justify-between items-center p-3 bg-slate-50/50 rounded-lg border border-slate-100 text-[10px] hover:bg-white hover:shadow-sm transition-all group">
                  <code className="text-teal-600 font-bold group-hover:text-teal-700 transition-colors">{p}</code>
                  <span className="text-slate-500 italic">— {d}</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] mb-5">Example Horn Clause</h4>
            <div className="bg-[#1e293b] p-5 rounded-2xl shadow-xl border border-slate-800">
              <pre className="text-[11px] text-teal-400 overflow-x-auto leading-relaxed scrollbar-thin scrollbar-thumb-slate-700">
                <code>{`HasDisease(Patient, Influenza) :-
  HasSymptom(Patient, fever),
  HasSymptom(Patient, body_aches),
  NOT HasSymptom(Patient, rash).`}</code>
              </pre>
              <div className="mt-4 pt-4 border-t border-slate-700/50 text-[10px] text-slate-400 italic">
                <span className="text-slate-200 font-bold">Semantic Interpretation:</span> <br/>
                "A patient is deduced to have influenza IF they have fever AND body aches AND do NOT have a rash."
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
