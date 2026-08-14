import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  MarkerType
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Network, Users, Award, HelpCircle, ShieldAlert, Cpu, Share2 } from 'lucide-react';
import { api } from '../services/api';
import { Person, Technology } from '../types';

export const GraphExplorer: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [people, setPeople] = useState<Person[]>([]);
  const [technologies, setTechnologies] = useState<Technology[]>([]);
  
  const [selectedPersonId, setSelectedPersonId] = useState('');
  const [selectedTechId, setSelectedTechId] = useState('');
  const [exploreMode, setExploreMode] = useState<'traversal' | 'skills' | 'paths' | 'similar' | 'recommendations' | 'companies'>('traversal');
  
  const [nodes, setNodes, onNodesChange] = useNodesState<any>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<any>([]);
  
  const [loading, setLoading] = useState(false);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load people & technologies dropdown options
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [peopleData, techData] = await Promise.all([
          api.getPeople(),
          api.getTechnologies()
        ]);
        setPeople(peopleData);
        setTechnologies(techData);

        const personParam = searchParams.get('personId');
        if (personParam) {
          setSelectedPersonId(personParam);
        } else if (peopleData.length > 0) {
          setSelectedPersonId(peopleData[0].id);
        }

        if (techData.length > 0) {
          setSelectedTechId(techData[0].id);
        }
      } catch (err: any) {
        setError(err.message || 'Unable to load exploration data.');
      } finally {
        setLoadingInitial(false);
      }
    };
    loadInitialData();
  }, [searchParams]);

  const generateGraph = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const newNodes: any[] = [];
      const newEdges: any[] = [];

      // Reusable Node Styles
      const devStyle = {
        background: '#3c55f4',
        color: '#ffffff',
        border: '1px solid #2b3de0',
        padding: '10px 14px',
        fontWeight: 'bold',
        borderRadius: '8px',
        boxShadow: '0 4px 14px 0 rgba(60, 85, 244, 0.3)',
      };

      const skillStyle = {
        background: '#020617',
        color: '#10b981',
        border: '1px solid #059669',
        padding: '8px 12px',
        fontWeight: '500',
        borderRadius: '8px',
        boxShadow: '0 4px 6px -1px rgba(16, 185, 129, 0.1)',
      };

      const projectStyle = {
        background: '#020617',
        color: '#818cf8',
        border: '1px solid #4f46e5',
        padding: '8px 12px',
        fontWeight: '500',
        borderRadius: '8px',
        boxShadow: '0 4px 6px -1px rgba(99, 102, 241, 0.1)',
      };

      const techStyle = {
        background: '#020617',
        color: '#fbbf24',
        border: '1px solid #d97706',
        padding: '10px 14px',
        fontWeight: '600',
        borderRadius: '8px',
        boxShadow: '0 4px 14px 0 rgba(217, 119, 6, 0.15)',
      };

      // MODE 1: Graph Traversal for Technology (Developer -> HAS_SKILL -> Skill <- REQUIRES <- Project -> USES -> Technology)
      if (exploreMode === 'traversal') {
        if (!selectedTechId) return;
        const result = await api.getTechnologyTraversal(selectedTechId);
        const addedNodes = new Set<string>();

        // Add Root Technology Node
        const targetTech = result.technology;
        const techNodeId = `tech-${targetTech.id}`;
        newNodes.push({
          id: techNodeId,
          position: { x: 900, y: 250 },
          data: { label: `${targetTech.name}\n[${targetTech.category}]` },
          style: techStyle,
        });
        addedNodes.add(techNodeId);

        result.traversals.forEach((path, idx) => {
          const yPos = idx * 110 + 50;

          // 1. Developer Node
          const devNodeId = `dev-${path.developer.id}`;
          if (!addedNodes.has(devNodeId)) {
            newNodes.push({
              id: devNodeId,
              position: { x: 50, y: yPos },
              data: { label: `${path.developer.name}\n(${path.developer.experience} yrs exp)` },
              style: devStyle,
            });
            addedNodes.add(devNodeId);
          }

          // 2. Skill Node
          const skillNodeId = `sk-${path.skill.id}`;
          if (!addedNodes.has(skillNodeId)) {
            newNodes.push({
              id: skillNodeId,
              position: { x: 330, y: yPos },
              data: { label: `${path.skill.name}\n[${path.skill.category}]` },
              style: skillStyle,
            });
            addedNodes.add(skillNodeId);
          }

          // 3. Project Node
          const projNodeId = `proj-${path.project.id}`;
          if (!addedNodes.has(projNodeId)) {
            newNodes.push({
              id: projNodeId,
              position: { x: 610, y: yPos },
              data: { label: `${path.project.name}` },
              style: projectStyle,
            });
            addedNodes.add(projNodeId);
          }

          // Edges: Developer -> HAS_SKILL -> Skill
          const devToSkillId = `e-${devNodeId}-${skillNodeId}`;
          if (!newEdges.some(e => e.id === devToSkillId)) {
            newEdges.push({
              id: devToSkillId,
              source: devNodeId,
              target: skillNodeId,
              label: 'HAS_SKILL',
              animated: true,
              style: { stroke: '#10b981' },
              markerEnd: { type: MarkerType.ArrowClosed, color: '#10b981' },
            });
          }

          // Edges: Project -> REQUIRES -> Skill
          const projToSkillId = `e-${projNodeId}-${skillNodeId}`;
          if (!newEdges.some(e => e.id === projToSkillId)) {
            newEdges.push({
              id: projToSkillId,
              source: projNodeId,
              target: skillNodeId,
              label: 'REQUIRES',
              style: { stroke: '#818cf8' },
              markerEnd: { type: MarkerType.ArrowClosed, color: '#818cf8' },
            });
          }

          // Edges: Project -> USES -> Technology
          const projToTechId = `e-${projNodeId}-${techNodeId}`;
          if (!newEdges.some(e => e.id === projToTechId)) {
            newEdges.push({
              id: projToTechId,
              source: projNodeId,
              target: techNodeId,
              label: 'USES',
              animated: true,
              style: { stroke: '#fbbf24' },
              markerEnd: { type: MarkerType.ArrowClosed, color: '#fbbf24' },
            });
          }
        });
      }

      // MODE 2: Developer Recommendations (Shared Skills)
      else if (exploreMode === 'recommendations') {
        if (!selectedPersonId) return;
        const person = people.find(p => p.id === selectedPersonId) || await api.getPerson(selectedPersonId);
        const recResult = await api.getDeveloperRecommendations(selectedPersonId);
        const addedNodes = new Set<string>();

        // Root Developer
        newNodes.push({
          id: person.id,
          position: { x: 50, y: 250 },
          data: { label: `${person.name}\n(${person.experienceLevel})` },
          style: devStyle,
        });
        addedNodes.add(person.id);

        recResult.data.forEach((rec, idx) => {
          const recDevNodeId = `rec-dev-${rec.developer.id}`;
          const yPos = idx * 110 + 50;

          if (!addedNodes.has(recDevNodeId)) {
            newNodes.push({
              id: recDevNodeId,
              position: { x: 600, y: yPos },
              data: { label: `${rec.developer.name}\n(${rec.sharedSkillCount} shared skills)` },
              style: { ...devStyle, background: '#4f46e5' },
            });
            addedNodes.add(recDevNodeId);
          }

          rec.sharedSkills.forEach((skill, sIdx) => {
            const skillNodeId = `rec-sk-${skill.id}`;
            if (!addedNodes.has(skillNodeId)) {
              newNodes.push({
                id: skillNodeId,
                position: { x: 320, y: (idx * 2 + sIdx) * 60 + 50 },
                data: { label: skill.name },
                style: skillStyle,
              });
              addedNodes.add(skillNodeId);
            }

            // Root -> Skill
            newEdges.push({
              id: `e-${person.id}-${skillNodeId}`,
              source: person.id,
              target: skillNodeId,
              label: 'HAS_SKILL',
              style: { stroke: '#10b981' },
              markerEnd: { type: MarkerType.ArrowClosed, color: '#10b981' },
            });

            // Rec Dev -> Skill
            newEdges.push({
              id: `e-${recDevNodeId}-${skillNodeId}`,
              source: recDevNodeId,
              target: skillNodeId,
              label: 'HAS_SKILL',
              style: { stroke: '#a5b4fc' },
              markerEnd: { type: MarkerType.ArrowClosed, color: '#a5b4fc' },
            });
          });
        });
      }

      // MODE 3: Person Skills
      else if (exploreMode === 'skills') {
        if (!selectedPersonId) return;
        const person = people.find(p => p.id === selectedPersonId) || await api.getPerson(selectedPersonId);
        newNodes.push({
          id: person.id,
          position: { x: 50, y: 250 },
          data: { label: `${person.name}\n(${person.experienceLevel})` },
          style: devStyle,
        });

        const skills = await api.getPersonSkills(selectedPersonId);
        skills.forEach((skill, index) => {
          const yPos = index * 85 + 50 - ((skills.length - 1) * 85) / 2 + 250;
          newNodes.push({
            id: skill.id,
            position: { x: 380, y: yPos },
            data: { label: `${skill.name}\n[${skill.category}]` },
            style: skillStyle,
          });

          newEdges.push({
            id: `e-${person.id}-${skill.id}`,
            source: person.id,
            target: skill.id,
            label: 'HAS_SKILL',
            animated: true,
            style: { stroke: '#10b981' },
            markerEnd: { type: MarkerType.ArrowClosed, width: 14, height: 14, color: '#10b981' },
          });
        });
      }

      // MODE 4: Career Paths
      else if (exploreMode === 'paths') {
        if (!selectedPersonId) return;
        const person = people.find(p => p.id === selectedPersonId) || await api.getPerson(selectedPersonId);
        newNodes.push({
          id: person.id,
          position: { x: 50, y: 250 },
          data: { label: `${person.name}\n(${person.experienceLevel})` },
          style: devStyle,
        });

        const paths = await api.getCareerPaths(selectedPersonId);
        const addedNodeIds = new Set<string>([person.id]);

        paths.forEach((path, idx) => {
          const sourceSkillId = `src-sk-${path.sourceSkill}`;
          if (!addedNodeIds.has(sourceSkillId)) {
            const y = idx * 95 + 50 - ((paths.length - 1) * 95) / 2 + 250;
            newNodes.push({
              id: sourceSkillId,
              position: { x: 280, y },
              data: { label: path.sourceSkill },
              style: skillStyle,
            });
            addedNodeIds.add(sourceSkillId);

            newEdges.push({
              id: `e-${person.id}-${sourceSkillId}`,
              source: person.id,
              target: sourceSkillId,
              label: 'HAS_SKILL',
              style: { stroke: '#3b82f6' },
              markerEnd: { type: MarkerType.ArrowClosed, color: '#3b82f6' },
            });
          }

          if (!addedNodeIds.has(path.targetSkillId)) {
            const y = idx * 95 + 50 - ((paths.length - 1) * 95) / 2 + 250;
            newNodes.push({
              id: path.targetSkillId,
              position: { x: 530, y },
              data: { label: `${path.targetSkill}\n[${path.targetSkillCategory}]` },
              style: { ...skillStyle, color: '#f87171', borderColor: '#ef4444' },
            });
            addedNodeIds.add(path.targetSkillId);
          }

          const edgeId = `e-${sourceSkillId}-${path.targetSkillId}`;
          if (!newEdges.some(e => e.id === edgeId)) {
            newEdges.push({
              id: edgeId,
              source: sourceSkillId,
              target: path.targetSkillId,
              label: 'REQUIRES',
              animated: true,
              style: { stroke: '#f59e0b' },
              markerEnd: { type: MarkerType.ArrowClosed, color: '#f59e0b' },
            });
          }

          if (!addedNodeIds.has(path.targetRoleId)) {
            const y = idx * 95 + 50 - ((paths.length - 1) * 95) / 2 + 250;
            newNodes.push({
              id: path.targetRoleId,
              position: { x: 780, y },
              data: { label: path.targetRole },
              style: projectStyle,
            });
            addedNodeIds.add(path.targetRoleId);
          }

          const edgeRoleId = `e-${path.targetSkillId}-${path.targetRoleId}`;
          if (!newEdges.some(e => e.id === edgeRoleId)) {
            newEdges.push({
              id: edgeRoleId,
              source: path.targetSkillId,
              target: path.targetRoleId,
              label: 'REQUIRES',
              style: { stroke: '#818cf8' },
              markerEnd: { type: MarkerType.ArrowClosed, color: '#818cf8' },
            });
          }
        });
      }

      // MODE 5: Similar Professionals
      else if (exploreMode === 'similar') {
        if (!selectedPersonId) return;
        const person = people.find(p => p.id === selectedPersonId) || await api.getPerson(selectedPersonId);
        newNodes.push({
          id: person.id,
          position: { x: 50, y: 250 },
          data: { label: `${person.name}\n(${person.experienceLevel})` },
          style: devStyle,
        });

        const similar = await api.getPersonSimilar(selectedPersonId);
        const addedNodeIds = new Set<string>([person.id]);

        similar.forEach((sim, idx) => {
          if (!addedNodeIds.has(sim.person.id)) {
            const y = idx * 110 + 50 - ((similar.length - 1) * 110) / 2 + 250;
            newNodes.push({
              id: sim.person.id,
              position: { x: 550, y },
              data: { label: `${sim.person.name}\n(${sim.person.experienceLevel})` },
              style: { ...devStyle, background: '#4f46e5' },
            });
            addedNodeIds.add(sim.person.id);
          }

          sim.sharedSkills.forEach((skillName, sIdx) => {
            const skillNodeId = `shared-sk-${skillName}`;
            if (!addedNodeIds.has(skillNodeId)) {
              const y = (idx * 3 + sIdx) * 60 + 50;
              newNodes.push({
                id: skillNodeId,
                position: { x: 300, y },
                data: { label: skillName },
                style: skillStyle,
              });
              addedNodeIds.add(skillNodeId);
            }

            newEdges.push({
              id: `e-${person.id}-${skillNodeId}`,
              source: person.id,
              target: skillNodeId,
              label: 'HAS_SKILL',
              style: { stroke: '#10b981' },
              markerEnd: { type: MarkerType.ArrowClosed, color: '#10b981' },
            });

            newEdges.push({
              id: `e-${sim.person.id}-${skillNodeId}`,
              source: sim.person.id,
              target: skillNodeId,
              label: 'HAS_SKILL',
              style: { stroke: '#a5b4fc' },
              markerEnd: { type: MarkerType.ArrowClosed, color: '#a5b4fc' },
            });
          });
        });
      }

      // MODE 6: Companies / Technologies
      else if (exploreMode === 'companies') {
        if (!selectedPersonId) return;
        const person = people.find(p => p.id === selectedPersonId) || await api.getPerson(selectedPersonId);
        newNodes.push({
          id: person.id,
          position: { x: 50, y: 250 },
          data: { label: `${person.name}\n(${person.experienceLevel})` },
          style: devStyle,
        });

        const companyLinks = await api.getCompaniesBySkills(selectedPersonId);
        const addedNodeIds = new Set<string>([person.id]);

        companyLinks.forEach((link, idx) => {
          const compNodeId = `comp-${link.company.id}`;
          if (!addedNodeIds.has(compNodeId)) {
            const y = idx * 110 + 50 - ((companyLinks.length - 1) * 110) / 2 + 250;
            newNodes.push({
              id: compNodeId,
              position: { x: 680, y },
              data: { label: `${link.company.name}` },
              style: techStyle,
            });
            addedNodeIds.add(compNodeId);
          }

          link.matchingSkills.forEach((skillName, sIdx) => {
            const skillNodeId = `comp-sk-${skillName}`;
            if (!addedNodeIds.has(skillNodeId)) {
              const y = (idx * 2 + sIdx) * 75 + 50;
              newNodes.push({
                id: skillNodeId,
                position: { x: 350, y },
                data: { label: skillName },
                style: skillStyle,
              });
              addedNodeIds.add(skillNodeId);
            }

            newEdges.push({
              id: `e-${person.id}-${skillNodeId}`,
              source: person.id,
              target: skillNodeId,
              style: { stroke: '#10b981' },
              markerEnd: { type: MarkerType.ArrowClosed, color: '#10b981' },
            });

            newEdges.push({
              id: `e-${skillNodeId}-${compNodeId}`,
              source: skillNodeId,
              target: compNodeId,
              label: 'USES',
              animated: true,
              style: { stroke: '#fbbf24' },
              markerEnd: { type: MarkerType.ArrowClosed, color: '#fbbf24' },
            });
          });
        });
      }

      setNodes(newNodes);
      setEdges(newEdges);
    } catch (err: any) {
      setError(err.message || 'Failed to query and render graph traversal.');
    } finally {
      setLoading(false);
    }
  }, [selectedPersonId, selectedTechId, exploreMode, people, setNodes, setEdges]);

  useEffect(() => {
    if ((selectedPersonId || selectedTechId) && (people.length > 0 || technologies.length > 0)) {
      generateGraph();
    }
  }, [selectedPersonId, selectedTechId, exploreMode, people, technologies, generateGraph]);

  if (loadingInitial) {
    return (
      <div className="p-8 max-w-7xl mx-auto space-y-6 animate-pulse">
        <div className="h-8 bg-slate-800 rounded w-1/4"></div>
        <div className="h-24 bg-slate-900 border border-slate-850 rounded-xl"></div>
        <div className="h-[500px] bg-slate-900 rounded-xl"></div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6 h-[calc(100vh-2rem)] flex flex-col">
      {/* Title */}
      <div className="shrink-0">
        <h1 className="text-3xl font-extrabold text-white">Interactive SkillGraph Explorer</h1>
        <p className="text-slate-400 mt-1">
          Visually explore multi-hop graph traversals retrieved directly from CognoDB Cloud.
        </p>
      </div>

      {/* Database Warning */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 shrink-0 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <ShieldAlert className="text-red-400" size={20} />
            <span className="text-sm text-red-200">{error}</span>
          </div>
          <button
            onClick={generateGraph}
            className="px-3 py-1 bg-red-600 hover:bg-red-500 text-xs font-semibold rounded text-white transition-colors cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Selector Panel */}
      <div className="bg-slate-900 border border-slate-850 rounded-xl p-4 shrink-0 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
          
          {/* Technology Selector (When in Traversal Mode) */}
          {exploreMode === 'traversal' ? (
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap">Target Technology</span>
              <select
                value={selectedTechId}
                onChange={(e) => setSelectedTechId(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg py-1.5 px-3 text-slate-200 text-xs focus:outline-none focus:border-brand-500 transition-colors w-full sm:w-56"
              >
                {technologies.map(t => (
                  <option key={t.id} value={t.id}>{t.name} ({t.category})</option>
                ))}
              </select>
            </div>
          ) : (
            /* Developer Selector */
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider whitespace-nowrap">Subject Developer</span>
              <select
                value={selectedPersonId}
                onChange={(e) => setSelectedPersonId(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg py-1.5 px-3 text-slate-200 text-xs focus:outline-none focus:border-brand-500 transition-colors w-full sm:w-56"
              >
                {people.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          )}

          {/* Mode Selector */}
          <div className="flex flex-wrap items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
            <button
              onClick={() => setExploreMode('traversal')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all ${
                exploreMode === 'traversal' ? 'bg-amber-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Cpu size={12} /> Tech Traversal
            </button>
            <button
              onClick={() => setExploreMode('recommendations')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all ${
                exploreMode === 'recommendations' ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Share2 size={12} /> Recommendations
            </button>
            <button
              onClick={() => setExploreMode('skills')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all ${
                exploreMode === 'skills' ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Users size={12} /> Skills
            </button>
            <button
              onClick={() => setExploreMode('paths')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all ${
                exploreMode === 'paths' ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Award size={12} /> Projects & Skills
            </button>
            <button
              onClick={() => setExploreMode('similar')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all ${
                exploreMode === 'similar' ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Network size={12} /> Similar Devs
            </button>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 text-[10px] text-slate-400 font-bold uppercase tracking-wider shrink-0 bg-slate-950/40 p-2 rounded-lg border border-slate-850">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-[#3c55f4]"></span> Developer
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-[#020617] border border-[#059669]"></span> Skill
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-[#020617] border border-[#4f46e5]"></span> Project
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-[#020617] border border-[#d97706]"></span> Technology
          </div>
        </div>
      </div>

      {/* Traversal Query Path Banner */}
      {exploreMode === 'traversal' && (
        <div className="bg-slate-900/70 border border-slate-800/80 rounded-xl px-4 py-2 text-xs text-slate-300 flex items-center gap-2">
          <span className="font-bold text-amber-400 uppercase tracking-wider">Multi-hop Cypher Traversal:</span>
          <code className="text-emerald-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
            Developer -[:HAS_SKILL]-&gt; Skill &lt;-[:REQUIRES]- Project -[:USES]-&gt; Technology
          </code>
        </div>
      )}

      {/* React Flow Board */}
      <div className="flex-1 bg-slate-950 border border-slate-850 rounded-2xl overflow-hidden relative shadow-inner">
        {loading && (
          <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center z-50">
            <div className="flex flex-col items-center gap-3">
              <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-sm font-semibold text-slate-300">Traversing CognoDB graph network...</span>
            </div>
          </div>
        )}

        {nodes.length > 0 ? (
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            fitView
            minZoom={0.4}
            maxZoom={1.5}
          >
            <Background color="#1e293b" gap={16} size={1} />
            <Controls />
            <MiniMap zoomable pannable />
          </ReactFlow>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-center p-8 space-y-4">
            <div className="w-12 h-12 bg-slate-900 border border-slate-800 rounded-full flex items-center justify-center text-slate-500">
              <HelpCircle size={22} />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-300">No graph traversal paths found</h3>
              <p className="text-sm text-slate-500 max-w-sm">No connections were found for this selection in CognoDB.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
