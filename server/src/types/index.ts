export interface Developer {
  id: string;
  name: string;
  email: string;
  experience: number;
}

export interface Skill {
  id: string;
  name: string;
  category: string;
  description?: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
}

export interface Technology {
  id: string;
  name: string;
  category: string;
}

export interface Person {
  id: string;
  name: string;
  headline: string;
  experienceLevel: 'Entry' | 'Mid' | 'Senior' | 'Lead' | 'Principal';
  location: string;
  bio: string;
}


export interface Role {
  id: string;
  title: string;
  description: string;
  level: 'Entry' | 'Mid' | 'Senior' | 'Lead';
}

export interface Company {
  id: string;
  name: string;
  description: string;
  size: 'Small' | 'Medium' | 'Large' | 'Enterprise';
  website: string;
}

export interface Industry {
  id: string;
  name: string;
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
  personName: string;
  sourceSkill: string;
  targetSkill: string;
  targetRole: string;
  relationStrength: number;
  importance: string;
}
