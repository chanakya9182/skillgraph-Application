import React, { useEffect, useState } from 'react';
import { Building2, Globe, Users, Briefcase, Award, ShieldAlert, ChevronRight } from 'lucide-react';
import { api } from '../services/api';
import { Company, Role, Skill } from '../types';

export const CompaniesExplorer: React.FC = () => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null);
  
  const [companyDetails, setCompanyDetails] = useState<(Company & { roles: Role[] }) | null>(null);
  const [requiredSkills, setRequiredSkills] = useState<(Skill & { roleCount: number; roles: string[] })[]>([]);
  
  const [loadingList, setLoadingList] = useState(true);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadCompanies = async () => {
    setLoadingList(true);
    setError(null);
    try {
      const data = await api.getCompanies();
      setCompanies(data);
      if (data.length > 0) {
        setSelectedCompanyId(data[0].id);
      }
    } catch (err: any) {
      setError(err.message || 'Unable to load company directories.');
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    loadCompanies();
  }, []);

  useEffect(() => {
    const loadDetails = async () => {
      if (!selectedCompanyId) return;
      setLoadingDetails(true);
      try {
        const [details, skills] = await Promise.all([
          api.getCompany(selectedCompanyId),
          api.getCompanyRequiredSkills(selectedCompanyId)
        ]);
        setCompanyDetails(details);
        setRequiredSkills(skills);
      } catch (err: any) {
        console.error('Error loading company details:', err);
      } finally {
        setLoadingDetails(false);
      }
    };
    loadDetails();
  }, [selectedCompanyId]);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold text-white">Hiring Companies Explorer</h1>
        <p className="text-slate-400 mt-1">Explore firms, open positions, and aggregated skill demand within their respective industries.</p>
      </div>

      {/* Database Offline Warning */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ShieldAlert className="text-red-400 shrink-0" size={28} />
            <div>
              <h3 className="font-semibold text-red-200">Unable to load companies</h3>
              <p className="text-sm text-red-300/80">{error}</p>
            </div>
          </div>
          <button
            onClick={loadCompanies}
            className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Main split grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Companies list */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Company Directory</h2>
          
          {loadingList ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, idx) => (
                <div key={idx} className="bg-slate-900 border border-slate-800 rounded-xl p-4 animate-pulse h-20"></div>
              ))}
            </div>
          ) : companies.length > 0 ? (
            <div className="space-y-3">
              {companies.map((company) => (
                <div
                  key={company.id}
                  onClick={() => setSelectedCompanyId(company.id)}
                  className={`p-4 rounded-xl border flex items-center justify-between cursor-pointer transition-all duration-200 ${
                    selectedCompanyId === company.id
                      ? 'bg-brand-600/10 border-brand-500 text-brand-300 shadow-md shadow-brand-650/[0.03]'
                      : 'bg-slate-900 border-slate-800/80 hover:border-slate-700/80 text-slate-300'
                  }`}
                >
                  <div className="space-y-1 pr-4">
                    <h3 className="font-bold text-sm text-white">{company.name}</h3>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span className="font-medium text-brand-400">{company.industryName}</span>
                      <span>•</span>
                      <span>{company.size}</span>
                    </div>
                  </div>
                  <ChevronRight size={16} className={`${selectedCompanyId === company.id ? 'text-brand-400' : 'text-slate-600'}`} />
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-slate-900 border border-slate-850 rounded-xl p-6 text-center text-slate-500 text-sm">
              No companies found.
            </div>
          )}
        </div>

        {/* Right Side: Active Company Details, positions, required skills */}
        <div className="lg:col-span-2">
          {loadingDetails ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-6 animate-pulse h-96">
              <div className="h-6 bg-slate-850 rounded w-1/3"></div>
              <div className="h-4 bg-slate-850 rounded w-1/2"></div>
              <div className="h-20 bg-slate-850 rounded w-full"></div>
            </div>
          ) : companyDetails ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-xl shadow-slate-950/20 space-y-8">
              
              {/* Header Info */}
              <div className="border-b border-slate-800 pb-6 flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <Building2 className="text-brand-400" size={24} />
                    <h2 className="text-2xl font-bold text-white">{companyDetails.name}</h2>
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-400">
                    <span className="font-bold text-brand-400 bg-brand-500/10 border border-brand-500/20 px-2.5 py-0.5 rounded-full uppercase">
                      {companyDetails.industryName}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users size={14} /> Size: <strong>{companyDetails.size}</strong>
                    </span>
                    {companyDetails.website && (
                      <a
                        href={companyDetails.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-brand-400 hover:text-brand-300 transition-colors"
                      >
                        <Globe size={14} /> Visit Website
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">About Company</h3>
                <p className="text-sm text-slate-300 leading-relaxed mt-1">{companyDetails.description}</p>
              </div>

              {/* Grid: Open Positions & Aggregated Skill explorer */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-slate-800 pt-6">
                
                {/* Positions hired */}
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                    <Briefcase size={16} className="text-brand-400" /> Active Job Positions
                  </h3>
                  
                  {companyDetails.roles && companyDetails.roles.length > 0 ? (
                    <div className="space-y-3">
                      {companyDetails.roles.map((role) => (
                        <div key={role.id} className="bg-slate-950/40 border border-slate-850 rounded-xl p-4 space-y-1.5">
                          <div className="flex items-center justify-between">
                            <h4 className="font-bold text-sm text-slate-200">{role.title}</h4>
                            <span className="text-[10px] px-2 py-0.5 bg-slate-900 border border-slate-800 text-slate-400 rounded-full">
                              {role.level}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{role.description}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-slate-950/40 rounded-xl p-6 text-center text-slate-500 text-xs">
                      No active listings found.
                    </div>
                  )}
                </div>

                {/* Aggregated Skills demanded */}
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                    <Award size={16} className="text-amber-400" /> Aggregate Skill Demands
                  </h3>
                  
                  {requiredSkills.length > 0 ? (
                    <div className="space-y-3">
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        Skills required by roles hired at {companyDetails.name}, sorted by frequency:
                      </p>
                      
                      <div className="space-y-2">
                        {requiredSkills.map((sk) => (
                          <div key={sk.id} className="bg-slate-950/20 border border-slate-850/80 rounded-xl p-3 flex flex-col justify-between gap-2">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-bold text-slate-100">{sk.name}</span>
                              <span className="text-[10px] px-2 py-0.5 bg-brand-500/10 text-brand-400 border border-brand-500/20 rounded font-semibold">
                                Required by {sk.roleCount} {sk.roleCount === 1 ? 'role' : 'roles'}
                              </span>
                            </div>
                            
                            {/* Role names bubble tags */}
                            <div className="flex flex-wrap gap-1">
                              {sk.roles.map((rName) => (
                                <span key={rName} className="text-[9px] px-1.5 py-0.5 bg-slate-900 border border-slate-800/80 text-slate-400 rounded">
                                  {rName}
                                </span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-slate-950/40 rounded-xl p-6 text-center text-slate-500 text-xs">
                      No skill demands indexed for this firm.
                    </div>
                  )}
                </div>

              </div>

            </div>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-500 text-sm">
              Select a company from the list to view its career and skill intelligence footprint.
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
