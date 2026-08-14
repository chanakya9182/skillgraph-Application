import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Award, Network, Building2, HelpCircle, ArrowRight, ShieldAlert } from 'lucide-react';
import { api } from '../services/api';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<{ people: number; skills: number; roles: number; companies: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getStats();
      setStats(data);
    } catch (err: any) {
      setError(err.message || 'Unable to load graph data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const actionCards = [
    {
      title: 'Explore People',
      description: 'Search professional profiles, analyze individual skill matrices, and discover similar talent networks.',
      link: '/people',
      icon: Users,
      color: 'bg-indigo-600/10 border-indigo-500/20 hover:border-indigo-500/50 text-indigo-400',
    },
    {
      title: 'Analyze Career Match',
      description: 'Check alignment against target job roles. Get percentage matches, mapping core assets, and gaps to close.',
      link: '/career-match',
      icon: Award,
      color: 'bg-emerald-600/10 border-emerald-500/20 hover:border-emerald-500/50 text-emerald-400',
    },
    {
      title: 'Graph Explorer',
      description: 'Interact with visual networks representing multi-hop skill links, career pathways, and company node clusters.',
      link: '/explore',
      icon: Network,
      color: 'bg-brand-600/10 border-brand-500/20 hover:border-brand-500/50 text-brand-400',
    },
    {
      title: 'Explore Companies',
      description: 'Review operating industries and aggregate skill profiles requested across multiple open roles.',
      link: '/companies',
      icon: Building2,
      color: 'bg-amber-600/10 border-amber-500/20 hover:border-amber-500/50 text-amber-400',
    },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-10">
      {/* Hero Header */}
      <div className="flex flex-col gap-4">
        <h1 className="text-4xl font-extrabold text-white tracking-tight sm:text-5xl">
          SkillGraph Platform
        </h1>
        <p className="text-xl text-slate-400 max-w-3xl">
          A career and skill intelligence interface driven by a graph database structure. Traverses complex linkages between professionals, target skills, roles, and hiring firms.
        </p>
      </div>

      {/* Database Status Alert */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ShieldAlert className="text-red-400 shrink-0" size={28} />
            <div>
              <h3 className="font-semibold text-red-200">Database Connection Warning</h3>
              <p className="text-sm text-red-300/80">{error}</p>
            </div>
          </div>
          <button
            onClick={loadStats}
            className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Retry Connection
          </button>
        </div>
      )}

      {/* Stats Section */}
      <div>
        <h2 className="text-lg font-semibold text-slate-300 mb-4 flex items-center gap-2">
          Platform Live Statistics <span className="text-xs font-normal text-slate-500">(CognoDB Node Count)</span>
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {loading ? (
            Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="bg-slate-900 border border-slate-800 rounded-xl p-6 animate-pulse">
                <div className="w-10 h-10 bg-slate-800 rounded-lg mb-4"></div>
                <div className="h-6 bg-slate-800 rounded w-1/3 mb-2"></div>
                <div className="h-4 bg-slate-800 rounded w-2/3"></div>
              </div>
            ))
          ) : (
            <>
              <div className="bg-slate-900 border border-slate-800/80 rounded-xl p-6 hover:bg-slate-900/80 transition-colors">
                <div className="w-10 h-10 bg-indigo-500/10 rounded-lg flex items-center justify-center text-indigo-400 mb-4">
                  <Users size={20} />
                </div>
                <p className="text-3xl font-extrabold text-white">{stats?.people || 0}</p>
                <p className="text-sm text-slate-400 mt-1">Professionals</p>
              </div>

              <div className="bg-slate-900 border border-slate-800/80 rounded-xl p-6 hover:bg-slate-900/80 transition-colors">
                <div className="w-10 h-10 bg-emerald-500/10 rounded-lg flex items-center justify-center text-emerald-400 mb-4">
                  <Network size={20} />
                </div>
                <p className="text-3xl font-extrabold text-white">{stats?.skills || 0}</p>
                <p className="text-sm text-slate-400 mt-1">Skills Nodes</p>
              </div>

              <div className="bg-slate-900 border border-slate-800/80 rounded-xl p-6 hover:bg-slate-900/80 transition-colors">
                <div className="w-10 h-10 bg-brand-500/10 rounded-lg flex items-center justify-center text-brand-400 mb-4">
                  <Award size={20} />
                </div>
                <p className="text-3xl font-extrabold text-white">{stats?.roles || 0}</p>
                <p className="text-sm text-slate-400 mt-1">Job Roles</p>
              </div>

              <div className="bg-slate-900 border border-slate-800/80 rounded-xl p-6 hover:bg-slate-900/80 transition-colors">
                <div className="w-10 h-10 bg-amber-500/10 rounded-lg flex items-center justify-center text-amber-400 mb-4">
                  <Building2 size={20} />
                </div>
                <p className="text-3xl font-extrabold text-white">{stats?.companies || 0}</p>
                <p className="text-sm text-slate-400 mt-1">Hiring Companies</p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Action Cards */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-300">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {actionCards.map((card, index) => {
            const Icon = card.icon;
            return (
              <div
                key={index}
                onClick={() => navigate(card.link)}
                className={`border rounded-xl p-6 flex flex-col justify-between cursor-pointer group hover:bg-slate-900/20 transition-all duration-200 ${card.color}`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-2.5 rounded-lg bg-slate-950/80 shrink-0">
                      <Icon size={22} />
                    </div>
                    <ArrowRight className="text-slate-500 group-hover:text-slate-200 transition-transform group-hover:translate-x-1" size={18} />
                  </div>
                  <h3 className="text-lg font-bold text-white group-hover:text-brand-300 transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                    {card.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Graphic Description Panel */}
      <div className="bg-slate-900/60 border border-slate-850 rounded-xl p-6 flex flex-col md:flex-row items-center gap-6">
        <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400 shrink-0">
          <HelpCircle size={24} />
        </div>
        <div className="space-y-1">
          <h4 className="font-semibold text-white">Why a Graph Database for Career Intelligence?</h4>
          <p className="text-sm text-slate-400 leading-relaxed">
            Relational databases require costly recursive table joins to map multi-hop relationships (e.g., matching a person to related skills required by open roles). Graph databases traverse memory-mapped index-free adjacency pointers instantly, allowing deep structural queries (such as similar professionals and dynamic career path suggestions) to execute in milliseconds.
          </p>
        </div>
      </div>
    </div>
  );
};
