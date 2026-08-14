import {
  Person,
  Skill,
  Role,
  Company,
  CareerMatchResult,
  CareerPathStep,
  Developer,
  Project,
  Technology,
  TechnologyTraversalResult,
  DeveloperRecommendation
} from '../types';

const API_BASE = '/api';

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  count?: number;
  skill?: Skill;
  technology?: Technology;
  developerId?: string;
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let message = 'Unable to fetch data from the server.';
    try {
      const data = await response.json();
      message = data.message || data.error || message;
    } catch {
      if (response.status === 503) {
        message = 'Graph database is currently offline. Please try again later.';
      } else {
        message = response.statusText || message;
      }
    }
    
    const error = new Error(message) as any;
    error.status = response.status;
    throw error;
  }
  
  const payload: ApiResponse<T> = await response.json();
  return payload.data;
}

async function handleFullResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let message = 'Unable to fetch data from the server.';
    try {
      const data = await response.json();
      message = data.message || data.error || message;
    } catch {
      if (response.status === 503) {
        message = 'Graph database is currently offline. Please try again later.';
      } else {
        message = response.statusText || message;
      }
    }
    
    const error = new Error(message) as any;
    error.status = response.status;
    throw error;
  }
  
  return await response.json();
}

export const api = {
  // Graph Stats
  async getStats(): Promise<{ people: number; skills: number; roles: number; companies: number }> {
    const res = await fetch(`${API_BASE}/graph/stats`);
    return handleResponse(res);
  },

  // 1. GET all developers with their skills
  async getDevelopers(): Promise<Developer[]> {
    const res = await fetch(`${API_BASE}/developers`);
    return handleResponse(res);
  },

  // 5. GET a developer by ID with skills and projects
  async getDeveloper(id: string): Promise<Developer> {
    const res = await fetch(`${API_BASE}/developers/${id}`);
    return handleResponse(res);
  },

  // 9. GET developer recommendations based on shared skills
  async getDeveloperRecommendations(id: string): Promise<{ developerId: string; count: number; data: DeveloperRecommendation[] }> {
    const res = await fetch(`${API_BASE}/developers/${id}/recommendations`);
    return handleFullResponse(res);
  },

  // 7. GET developers who have a given skill
  async getDevelopersBySkill(skillId: string): Promise<{ skill: Skill; count: number; data: Developer[] }> {
    const res = await fetch(`${API_BASE}/skills/${encodeURIComponent(skillId)}/developers`);
    return handleFullResponse(res);
  },

  // 2. GET all skills
  async getSkills(): Promise<Skill[]> {
    const res = await fetch(`${API_BASE}/skills`);
    return handleResponse(res);
  },

  // 3. GET all projects with technologies
  async getProjects(): Promise<Project[]> {
    const res = await fetch(`${API_BASE}/projects`);
    return handleResponse(res);
  },

  // 6. GET projects that require a given skill
  async getProjectsByRequiredSkill(skillId: string): Promise<{ skill: Skill; count: number; data: Project[] }> {
    const res = await fetch(`${API_BASE}/skills/${encodeURIComponent(skillId)}/projects`);
    return handleFullResponse(res);
  },

  // 4. GET all technologies
  async getTechnologies(): Promise<Technology[]> {
    const res = await fetch(`${API_BASE}/technologies`);
    return handleResponse(res);
  },

  // 8. GET graph traversal results for a given technology
  async getTechnologyTraversal(techId: string): Promise<TechnologyTraversalResult> {
    const res = await fetch(`${API_BASE}/technologies/${encodeURIComponent(techId)}/traversal`);
    const full = await handleFullResponse<any>(res);
    return {
      technology: full.technology,
      traversals: full.data || []
    };
  },

  // Legacy compatibility helpers (maps to CognoDB data seamlessly)
  async getPeople(): Promise<Person[]> {
    const res = await fetch(`${API_BASE}/people`);
    return handleResponse(res);
  },

  async getPerson(id: string): Promise<Person> {
    const res = await fetch(`${API_BASE}/people/${id}`);
    return handleResponse(res);
  },

  async getPersonSkills(id: string): Promise<Skill[]> {
    const res = await fetch(`${API_BASE}/people/${id}/skills`);
    return handleResponse(res);
  },

  async getPersonSimilar(id: string): Promise<{ person: Person; sharedSkills: string[]; sharedCount: number }[]> {
    const res = await fetch(`${API_BASE}/people/${id}/similar`);
    return handleResponse(res);
  },

  async getRoles(): Promise<Role[]> {
    const res = await fetch(`${API_BASE}/roles`);
    return handleResponse(res);
  },

  async getRole(id: string): Promise<Role> {
    const res = await fetch(`${API_BASE}/roles/${id}`);
    return handleResponse(res);
  },

  async getRoleSkills(id: string): Promise<Skill[]> {
    const res = await fetch(`${API_BASE}/roles/${id}/skills`);
    return handleResponse(res);
  },

  async getCompanies(): Promise<Company[]> {
    const res = await fetch(`${API_BASE}/companies`);
    return handleResponse(res);
  },

  async getCompany(id: string): Promise<Company & { roles: Role[] }> {
    const res = await fetch(`${API_BASE}/companies/${id}`);
    return handleResponse(res);
  },

  async getCompanyRequiredSkills(id: string): Promise<(Skill & { roleCount: number; roles: string[] })[]> {
    const res = await fetch(`${API_BASE}/companies/${id}/required-skills`);
    return handleResponse(res);
  },

  async getCareerMatch(personId: string, roleId: string): Promise<CareerMatchResult> {
    const res = await fetch(`${API_BASE}/graph/career-match?personId=${encodeURIComponent(personId)}&roleId=${encodeURIComponent(roleId)}`);
    return handleResponse(res);
  },

  async getCareerPaths(personId: string): Promise<CareerPathStep[]> {
    const res = await fetch(`${API_BASE}/graph/career-paths/${personId}`);
    return handleResponse(res);
  },

  async getCompaniesBySkills(personId: string): Promise<{ company: Company; matchingSkills: string[]; hiringRoles: string[] }[]> {
    const res = await fetch(`${API_BASE}/graph/companies-by-skills/${personId}`);
    return handleResponse(res);
  }
};
