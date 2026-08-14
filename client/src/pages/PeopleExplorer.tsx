import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Briefcase, ArrowRight, ShieldAlert } from 'lucide-react';
import { api } from '../services/api';
import { Person } from '../types';

export const PeopleExplorer: React.FC = () => {
  const navigate = useNavigate();
  const [people, setPeople] = useState<Person[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPeople = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getPeople();
      setPeople(data);
    } catch (err: any) {
      setError(err.message || 'Unable to load professional profiles.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPeople();
  }, []);

  const filteredPeople = people.filter((p) => {
    const term = searchQuery.toLowerCase();
    return (
      p.name.toLowerCase().includes(term) ||
      p.headline.toLowerCase().includes(term) ||
      p.location.toLowerCase().includes(term)
    );
  });

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Header and Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Explore Professionals</h1>
          <p className="text-slate-400 mt-1">Browse skill profiles, industry specialists, and developer nodes in the network.</p>
        </div>
        
        {/* Search Bar */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
          <input
            type="text"
            placeholder="Search by name, role, city..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-brand-500 text-sm transition-colors"
          />
        </div>
      </div>

      {/* Database Offline Error */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ShieldAlert className="text-red-400 shrink-0" size={28} />
            <div>
              <h3 className="font-semibold text-red-200">Unable to load data</h3>
              <p className="text-sm text-red-300/80">{error}</p>
            </div>
          </div>
          <button
            onClick={loadPeople}
            className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Grid Content */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4 animate-pulse">
              <div className="space-y-2">
                <div className="h-5 bg-slate-800 rounded w-1/2"></div>
                <div className="h-4 bg-slate-800 rounded w-3/4"></div>
              </div>
              <div className="flex gap-4">
                <div className="h-4 bg-slate-800 rounded w-1/4"></div>
                <div className="h-4 bg-slate-800 rounded w-1/4"></div>
              </div>
              <div className="h-10 bg-slate-800 rounded-lg w-full"></div>
            </div>
          ))}
        </div>
      ) : filteredPeople.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPeople.map((person) => (
            <div
              key={person.id}
              className="bg-slate-900 border border-slate-800 hover:border-slate-700/80 rounded-xl p-6 flex flex-col justify-between hover:shadow-lg hover:shadow-brand-500/[0.02] transition-all duration-200 group"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <h3 className="text-lg font-bold text-white group-hover:text-brand-300 transition-colors">
                    {person.name}
                  </h3>
                  <span className="text-xs px-2.5 py-1 bg-brand-500/10 border border-brand-500/20 text-brand-400 font-semibold rounded-full">
                    {person.experienceLevel}
                  </span>
                </div>
                
                <p className="text-sm text-slate-300 font-medium line-clamp-1">
                  {person.headline}
                </p>
                
                <div className="flex items-center gap-4 text-xs text-slate-400">
                  <div className="flex items-center gap-1">
                    <MapPin size={14} />
                    <span>{person.location}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Briefcase size={14} />
                    <span>{person.skillCount || 0} skills</span>
                  </div>
                </div>

                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {person.bio}
                </p>
              </div>

              <div className="mt-6">
                <button
                  onClick={() => navigate(`/people/${person.id}`)}
                  className="w-full py-2 bg-slate-800 group-hover:bg-brand-600 text-slate-200 group-hover:text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  View Profile
                  <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center max-w-xl mx-auto space-y-4">
          <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-slate-500 mx-auto">
            <Search size={22} />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-semibold text-white">No professionals found</h3>
            <p className="text-sm text-slate-400">We couldn't find anyone matching "{searchQuery}". Try broadening your search terms.</p>
          </div>
        </div>
      )}
    </div>
  );
};
