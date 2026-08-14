import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { MapPin, Briefcase, Award, ArrowLeft, Users, Zap, ShieldAlert } from 'lucide-react';
import { api } from '../services/api';
import { Person, Skill, CareerPathStep } from '../types';

export const PersonProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [person, setPerson] = useState<Person | null>(null);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [similar, setSimilar] = useState<{ person: Person; sharedSkills: string[]; sharedCount: number }[]>([]);
  const [careerPaths, setCareerPaths] = useState<CareerPathStep[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const [personData, skillsData, similarData, pathsData] = await Promise.all([
        api.getPerson(id),
        api.getPersonSkills(id),
        api.getPersonSimilar(id),
        api.getCareerPaths(id)
      ]);
      setPerson(personData);
      setSkills(skillsData);
      setSimilar(similarData);
      setCareerPaths(pathsData);
    } catch (err: any) {
      setError(err.message || 'Unable to load professional profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  if (loading) {
    return (
      <div className="p-8 max-w-7xl mx-auto space-y-8 animate-pulse">
        <div className="h-6 bg-slate-800 rounded w-24"></div>
        <div className="bg-slate-900 border border-slate-850 rounded-2xl p-8 space-y-4">
          <div className="h-8 bg-slate-800 rounded w-1/4"></div>
          <div className="h-4 bg-slate-800 rounded w-1/3"></div>
          <div className="h-16 bg-slate-800 rounded w-3/4"></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-slate-900 rounded-2xl p-6 h-60"></div>
          <div className="bg-slate-900 rounded-2xl p-6 h-60"></div>
        </div>
      </div>
    );
  }

  if (error || !person) {
    return (
      <div className="p-8 max-w-2xl mx-auto text-center space-y-6">
        <div className="w-16 h-16 bg-red-500/10 border border-red-500/20 text-red-400 rounded-full flex items-center justify-center mx-auto">
          <ShieldAlert size={32} />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-white">Error Loading Profile</h2>
          <p className="text-slate-400">{error || 'The requested professional could not be found.'}</p>
        </div>
        <button
          onClick={() => navigate('/people')}
          className="px-6 py-2.5 bg-slate-850 hover:bg-slate-800 text-slate-200 text-sm font-semibold rounded-lg inline-flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft size={16} /> Back to Explorer
        </button>
      </div>
    );
  }

  // Group skills by category
  const skillsByCategory = skills.reduce((acc, skill) => {
    const cat = skill.category;
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(skill);
    return acc;
  }, {} as Record<string, Skill[]>);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Back navigation */}
      <div>
        <button
          onClick={() => navigate('/people')}
          className="text-slate-400 hover:text-slate-200 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
        >
          <ArrowLeft size={16} /> Back to Professionals
        </button>
      </div>

      {/* Main Profile Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-xl shadow-slate-950/20">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-3xl font-extrabold text-white">{person.name}</h1>
                <span className="text-xs px-3 py-1 bg-brand-500/10 border border-brand-500/20 text-brand-400 font-bold rounded-full uppercase tracking-wider">
                  {person.experienceLevel}
                </span>
              </div>
              <p className="text-lg font-medium text-brand-300">{person.headline}</p>
            </div>
            
            <div className="flex items-center gap-4 text-sm text-slate-400">
              <div className="flex items-center gap-1.5">
                <MapPin size={16} />
                <span>{person.location}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Briefcase size={16} />
                <span>{skills.length} skills nodes in profile</span>
              </div>
            </div>

            <div className="max-w-4xl border-t border-slate-800 pt-4">
              <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">About</h2>
              <p className="text-slate-300 mt-1 leading-relaxed text-sm">{person.bio}</p>
            </div>
          </div>

          <div className="flex shrink-0">
            <Link
              to={`/career-match?personId=${person.id}`}
              className="px-5 py-3 bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold rounded-lg flex items-center justify-center gap-2 shadow-lg shadow-brand-600/10 transition-all hover:-translate-y-0.5"
            >
              <Award size={18} />
              Analyze Role Match
            </Link>
          </div>
        </div>
      </div>

      {/* Grid of details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left column: Skills list */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
            <h3 className="text-xl font-bold text-white border-b border-slate-800 pb-3 flex items-center gap-2">
              <Zap size={20} className="text-brand-400" />
              Skill Spectrum & Competency
            </h3>

            {Object.keys(skillsByCategory).length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {Object.entries(skillsByCategory).map(([category, items]) => (
                  <div key={category} className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider bg-slate-950/60 px-3 py-1.5 rounded-lg border border-slate-800/40">
                      {category}
                    </h4>
                    <div className="space-y-2">
                      {items.map((skill) => (
                        <div key={skill.id} className="bg-slate-950/20 border border-slate-800/50 rounded-lg p-2.5 flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-white">{skill.name}</p>
                            <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">{skill.description}</p>
                          </div>
                          
                          {/* Proficiency Dots */}
                          <div className="flex gap-1">
                            {Array.from({ length: 5 }).map((_, idx) => (
                              <span
                                key={idx}
                                className={`w-2 h-2 rounded-full ${
                                  idx < (skill.proficiency || 0)
                                    ? 'bg-brand-500 shadow-sm shadow-brand-500/50'
                                    : 'bg-slate-800'
                                }`}
                              ></span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-slate-400 text-sm py-4">No skills loaded on this profile.</div>
            )}
          </div>

          {/* Feature 3: Career Path Recommendations */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-xl font-bold text-white border-b border-slate-800 pb-3 flex items-center gap-2">
              <Award size={20} className="text-emerald-400" />
              AI career Path Recommendations
            </h3>

            {careerPaths.length > 0 ? (
              <div className="space-y-4">
                <p className="text-sm text-slate-400">
                  By traversing skill relationships (<code>Person → HAS_SKILL → RELATED_TO → Skill ← REQUIRES ← Role</code>), we mapped target roles you are close to unlocking:
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {careerPaths.map((path, idx) => (
                    <div key={idx} className="bg-slate-950/40 border border-slate-850 rounded-xl p-4 flex flex-col justify-between space-y-3 hover:border-slate-800 transition-colors">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-slate-400">Path #{idx + 1}</span>
                          <span className="text-[10px] px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded-full font-bold uppercase border border-emerald-500/20">
                            {path.importance}
                          </span>
                        </div>
                        <h4 className="font-bold text-white">{path.targetRole}</h4>
                        <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/60">
                          You already have <strong className="text-brand-300">{path.sourceSkill}</strong>. <strong className="text-white">{path.targetSkill}</strong> is strongly related to {path.sourceSkill} and is required for <strong className="text-white">{path.targetRole}</strong>, making this a potential career path.
                        </p>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-900">
                        <span>Min Level Required: <strong>{path.minimumLevel}/5</strong></span>
                        <span>Relation Strength: <strong>{Math.round(path.relationStrength * 100)}%</strong></span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-slate-950/40 rounded-xl p-6 text-center text-slate-500 text-sm">
                No career path recommendations available. Check if your profile has skills.
              </div>
            )}
          </div>
        </div>

        {/* Right column: Similar professionals */}
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
            <h3 className="text-xl font-bold text-white border-b border-slate-800 pb-3 flex items-center gap-2">
              <Users size={20} className="text-indigo-400" />
              Similar Professionals
            </h3>
            
            {similar.length > 0 ? (
              <div className="space-y-4">
                <p className="text-xs text-slate-400 leading-relaxed">
                  Nodes that share overlapping skills in the graph database. Ordered by shared skill count:
                </p>
                <div className="space-y-3">
                  {similar.map((sim) => (
                    <div
                      key={sim.person.id}
                      onClick={() => navigate(`/people/${sim.person.id}`)}
                      className="p-3 bg-slate-950/40 hover:bg-slate-950 border border-slate-850 hover:border-slate-800 rounded-xl cursor-pointer transition-all flex justify-between items-start group"
                    >
                      <div className="space-y-1">
                        <h4 className="text-sm font-bold text-slate-200 group-hover:text-brand-400 transition-colors">
                          {sim.person.name}
                        </h4>
                        <p className="text-[11px] text-slate-400 font-medium line-clamp-1">{sim.person.headline}</p>
                        
                        {/* Shared skills preview tags */}
                        <div className="flex flex-wrap gap-1 mt-2">
                          {sim.sharedSkills.slice(0, 3).map((sName) => (
                            <span key={sName} className="text-[9px] px-1.5 py-0.5 bg-slate-900 border border-slate-800 text-slate-400 rounded">
                              {sName}
                            </span>
                          ))}
                          {sim.sharedSkills.length > 3 && (
                            <span className="text-[9px] px-1 py-0.5 text-slate-500 rounded">
                              +{sim.sharedSkills.length - 3} more
                            </span>
                          )}
                        </div>
                      </div>
                      <span className="shrink-0 text-[10px] px-2 py-0.5 bg-brand-500/10 border border-brand-500/20 text-brand-400 font-semibold rounded-full">
                        {sim.sharedCount} shared
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-slate-950/40 rounded-xl p-6 text-center text-slate-500 text-sm">
                No overlapping professionals found. Add more skills to trigger connection.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
