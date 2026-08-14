export interface Developer {
  id: string;
  name: string;
  email: string;
  experience: number;
  skills?: Skill[];
  projects?: Project[];
}

export interface Skill {
  id: string;
  name: string;
  category: string;
  description?: string;
  proficiency?: number;
  importance?: 'Core' | 'Important' | 'Optional';
  minimumLevel?: number;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  technologies?: Technology[];
}

export interface Technology {
  id: string;
  name: string;
  category: string;
}

export interface TraversalPath {
  project: Project;
  skill: Skill;
  developer: Developer;
}

export interface TechnologyTraversalResult {
  technology: Technology;
  traversals: TraversalPath[];
}

export interface DeveloperRecommendation {
  developer: Developer;
  sharedSkillCount: number;
  sharedSkills: Skill[];
  allSkills: Skill[];
}

export interface Person {
  id: string;
  name: string;
  headline: string;
  experienceLevel: string;
  location: string;
  bio: string;
  skillCount?: number;
}

export interface Role {
  id: string;
  title: string;
  description: string;
  level: string;
}

export interface Company {
  id: string;
  name: string;
  description: string;
  size: string;
  website: string;
  industryName?: string;
  roles?: Role[];
}

export interface CareerMatchResult {
  person: Person;
  role: Role;
  matchPercentage: number;
  matchingSkills: {
    id: string;
    name: string;
    proficiency: number;
    importance: string;
    requiredMinLevel: number;
  }[];
  missingSkills: {
    id: string;
    name: string;
    importance: string;
    requiredMinLevel: number;
  }[];
  totalRequiredSkills: number;
}

export interface CareerPathStep {
  sourceSkill: string;
  targetSkillId: string;
  targetSkill: string;
  targetSkillCategory: string;
  targetRoleId: string;
  targetRole: string;
  relationStrength: number;
  importance: string;
  minimumLevel: number;
}
