import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Award, CheckCircle2, AlertCircle, HelpCircle, ShieldAlert, ArrowRight } from 'lucide-react';
import { api } from '../services/api';
import { Person, Role, CareerMatchResult } from '../types';

export const CareerMatch: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [people, setPeople] = useState<Person[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  
  const [selectedPersonId, setSelectedPersonId] = useState('');
  const [selectedRoleId, setSelectedRoleId] = useState('');
  
  const [result, setResult] = useState<CareerMatchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadDropdownData = async () => {
      try {
        const [peopleData, rolesData] = await Promise.all([
          api.getPeople(),
          api.getRoles()
        ]);
        setPeople(peopleData);
        setRoles(rolesData);
        
        // Check if preselected person in URL
        const personParam = searchParams.get('personId');
        if (personParam) {
          setSelectedPersonId(personParam);
        } else if (peopleData.length > 0) {
          setSelectedPersonId(peopleData[0].id);
        }

        if (rolesData.length > 0) {
          setSelectedRoleId(rolesData[0].id);
        }
      } catch (err: any) {
        setError(err.message || 'Unable to load analysis options.');
      } finally {
        setLoadingInitial(false);
      }
    };
    loadDropdownData();
  }, [searchParams]);

  // Run analysis automatically if both are selected when data loads
  useEffect(() => {
    if (selectedPersonId && selectedRoleId && people.length > 0 && roles.length > 0 && !result) {
      handleAnalyze();
    }
  }, [selectedPersonId, selectedRoleId, people, roles]);

  const handleAnalyze = async () => {
    if (!selectedPersonId || !selectedRoleId) return;
    setLoading(true);
    setError(null);
    try {
      const matchResult = await api.getCareerMatch(selectedPersonId, selectedRoleId);
      setResult(matchResult);
    } catch (err: any) {
      setError(err.message || 'Analysis failed. Please check backend connection.');
    } finally {
      setLoading(false);
    }
  };

  const getMatchColor = (pct: number) => {
    if (pct >= 80) return 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5';
    if (pct >= 50) return 'text-amber-400 border-amber-500/20 bg-amber-500/5';
    return 'text-red-400 border-red-500/20 bg-red-500/5';
  };


  if (loadingInitial) {
    return (
      <div className="p-8 max-w-7xl mx-auto space-y-6 animate-pulse">
        <div className="h-8 bg-slate-800 rounded w-1/4"></div>
        <div className="h-24 bg-slate-900 border border-slate-850 rounded-xl"></div>
        <div className="h-96 bg-slate-900 rounded-xl"></div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold text-white">Career Alignment Analysis</h1>
        <p className="text-slate-400 mt-1">Select a professional and a target role to calculate skill coverage, identify gaps, and see recommended milestones.</p>
      </div>

      {/* Select Controls Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg shadow-slate-950/10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
          
          {/* Person Selector */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Select Professional</label>
            <select
              value={selectedPersonId}
              onChange={(e) => {
                setSelectedPersonId(e.target.value);
                setResult(null);
              }}
              className="w-full bg-slate-950 border border-slate-800 hover:border-slate-700/80 rounded-lg py-2.5 px-4 text-slate-100 font-medium focus:outline-none focus:border-brand-500 transition-colors text-sm"
            >
              {people.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {p.headline}
                </option>
              ))}
            </select>
          </div>

          {/* Role Selector */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Select Target Job Role</label>
            <div className="flex gap-4">
              <select
                value={selectedRoleId}
                onChange={(e) => {
                  setSelectedRoleId(e.target.value);
                  setResult(null);
                }}
                className="w-full bg-slate-950 border border-slate-800 hover:border-slate-700/80 rounded-lg py-2.5 px-4 text-slate-100 font-medium focus:outline-none focus:border-brand-500 transition-colors text-sm"
              >
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title} ({r.level})
                  </option>
                ))}
              </select>
              
              <button
                onClick={handleAnalyze}
                disabled={loading}
                className="px-6 py-2.5 bg-brand-600 hover:bg-brand-500 disabled:bg-slate-800 text-white font-bold rounded-lg text-sm transition-all shadow-md hover:shadow-brand-650/20 shrink-0 cursor-pointer disabled:cursor-not-allowed flex items-center justify-center min-w-36"
              >
                {loading ? 'Analyzing...' : 'Analyze Match'}
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Database Offline Error */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ShieldAlert className="text-red-400 shrink-0" size={28} />
            <div>
              <h3 className="font-semibold text-red-200">Analysis Error</h3>
              <p className="text-sm text-red-300/80">{error}</p>
            </div>
          </div>
          <button
            onClick={handleAnalyze}
            className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Analysis Results Display */}
      {loading ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-6 animate-pulse">
          <div className="flex items-center justify-between">
            <div className="h-6 bg-slate-850 rounded w-1/4"></div>
            <div className="h-10 bg-slate-850 rounded-full w-24"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-850 rounded-xl h-48"></div>
            <div className="bg-slate-850 rounded-xl h-48"></div>
          </div>
        </div>
      ) : result ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-xl shadow-slate-950/20 space-y-8">
          
          {/* Top summary row: Match percentage */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-800">
            <div>
              <h2 className="text-2xl font-bold text-white">Analysis Result</h2>
              <p className="text-slate-400 text-sm mt-1">
                Comparing <strong className="text-brand-300">{result.person.name}</strong> against <strong className="text-white">{result.role.title}</strong> requirements.
              </p>
            </div>
            
            {/* Visual Match score ring/badge */}
            <div className={`border rounded-xl px-6 py-4 flex flex-col items-center justify-center shrink-0 min-w-40 select-none ${getMatchColor(result.matchPercentage)}`}>
              <span className="text-sm font-bold uppercase tracking-wider text-slate-400">Match Rate</span>
              <span className="text-4xl font-black mt-1">{result.matchPercentage}%</span>
            </div>
          </div>

          {/* Detailed Skill Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Column 1: Matching Skills */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-emerald-400 flex items-center gap-2 uppercase tracking-wider">
                <CheckCircle2 size={16} /> Matching Competencies ({result.matchingSkills.length})
              </h3>
              
              {result.matchingSkills.length > 0 ? (
                <div className="space-y-3">
                  {result.matchingSkills.map((sk) => (
                    <div key={sk.id} className="bg-slate-950/30 border border-slate-850 rounded-xl p-4 flex flex-col justify-between space-y-2 hover:border-slate-800 transition-colors">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-100">{sk.name}</span>
                        <span className="text-[10px] px-2 py-0.5 bg-slate-900 border border-slate-800 text-slate-400 font-medium rounded-full">
                          {sk.importance} Required
                        </span>
                      </div>
                      
                      {/* Metric Comparison */}
                      <div className="flex items-center justify-between text-xs text-slate-400 mt-2">
                        <span>Target Level required: <strong>{sk.requiredMinLevel}/5</strong></span>
                        <span className="text-brand-400">Your level: <strong>{sk.proficiency}/5</strong></span>
                      </div>
                      
                      {/* Bar graph */}
                      <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mt-1">
                        <div
                          className="h-full bg-emerald-500"
                          style={{ width: `${(sk.proficiency / 5) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-slate-950/40 rounded-xl p-6 border border-slate-850 text-center text-slate-500 text-sm">
                  No matching required skills. You may need to review the role's prerequisites.
                </div>
              )}
            </div>

            {/* Column 2: Missing Skills */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-amber-400 flex items-center gap-2 uppercase tracking-wider">
                <AlertCircle size={16} /> Gaps to Close ({result.missingSkills.length})
              </h3>
              
              {result.missingSkills.length > 0 ? (
                <div className="space-y-3">
                  {result.missingSkills.map((sk) => (
                    <div key={sk.id} className="bg-slate-950/30 border border-slate-850 rounded-xl p-4 flex flex-col justify-between space-y-2 hover:border-slate-800 transition-colors">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-200">{sk.name}</span>
                        <span className="text-[10px] px-2 py-0.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 font-medium rounded-full">
                          {sk.importance}
                        </span>
                      </div>
                      
                      <div className="flex items-center justify-between text-xs text-slate-400 mt-2">
                        <span>Minimum Level requested: <strong>{sk.requiredMinLevel}/5</strong></span>
                        <span className="text-red-400">Your level: <strong>0/5 (Unacquired)</strong></span>
                      </div>
                      
                      {/* Empty bar */}
                      <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mt-1">
                        <div className="h-full bg-slate-700" style={{ width: '0%' }}></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-slate-950/40 rounded-xl p-6 border border-slate-850 text-center text-emerald-400/90 text-sm font-medium">
                  ✓ Perfect Alignment! You already possess all the required skills for this role.
                </div>
              )}
            </div>

          </div>

          {/* Action Footer */}
          <div className="border-t border-slate-800 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <HelpCircle className="text-slate-500 shrink-0" size={18} />
              <p className="text-xs text-slate-400">
                Matches are weighted based on skill importance: Core skills carry higher multipliers than optional skills.
              </p>
            </div>
            <button
              onClick={() => navigate(`/people/${result.person.id}`)}
              className="text-xs font-semibold text-brand-400 hover:text-brand-300 flex items-center gap-1 transition-colors cursor-pointer"
            >
              Back to Profile
              <ArrowRight size={14} />
            </button>
          </div>

        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center max-w-xl mx-auto space-y-4">
          <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-slate-500 mx-auto">
            <Award size={22} />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-semibold text-white">Alignment details pending</h3>
            <p className="text-sm text-slate-400">Select a professional and target role from the dropdown controls above to evaluate career compatibility metrics.</p>
          </div>
        </div>
      )}
    </div>
  );
};
