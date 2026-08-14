import { getDriver } from '../config/database';
import { mapNode, mapNodes } from '../utils/neo4jHelper';
import { Developer, Skill, Project } from '../types';

export interface DeveloperWithSkills extends Developer {
  skills: Skill[];
}

export interface DeveloperDetail extends Developer {
  skills: Skill[];
  projects: Project[];
}

export interface DeveloperRecommendation {
  developer: Developer;
  sharedSkillCount: number;
  sharedSkills: Skill[];
  allSkills: Skill[];
}

export class DeveloperService {
  /**
   * 1. GET all developers with their skills
   */
  static async getAllDevelopers(): Promise<DeveloperWithSkills[]> {
    const driver = getDriver();
    const session = driver.session();
    try {
      const result = await session.run(`
        MATCH (d:Developer)
        OPTIONAL MATCH (d)-[:HAS_SKILL]->(s:Skill)
        RETURN d, collect(distinct s) as skills
        ORDER BY d.name ASC
      `);

      return result.records.map(record => {
        const developer = mapNode<Developer>(record.get('d'))!;
        const skills = mapNodes<Skill>(record.get('skills'));
        return { ...developer, skills };
      });
    } finally {
      await session.close();
    }
  }

  /**
   * 5. GET a developer by ID with their skills and projects
   */
  static async getDeveloperById(id: string): Promise<DeveloperDetail | null> {
    const driver = getDriver();
    const session = driver.session();
    try {
      const result = await session.run(
        `
        MATCH (d:Developer {id: $id})
        OPTIONAL MATCH (d)-[:HAS_SKILL]->(s:Skill)
        OPTIONAL MATCH (d)-[:WORKS_ON]->(p:Project)
        RETURN d, collect(distinct s) as skills, collect(distinct p) as projects
        `,
        { id }
      );

      if (result.records.length === 0) return null;

      const record = result.records[0];
      const developer = mapNode<Developer>(record.get('d'));
      if (!developer) return null;

      const skills = mapNodes<Skill>(record.get('skills'));
      const projects = mapNodes<Project>(record.get('projects'));

      return { ...developer, skills, projects };
    } finally {
      await session.close();
    }
  }

  /**
   * 7. GET developers who have a given skill
   */
  static async getDevelopersBySkill(skillId: string): Promise<{ skill: Skill; developers: DeveloperWithSkills[] } | null> {
    const driver = getDriver();
    const session = driver.session();
    try {
      const result = await session.run(
        `
        MATCH (targetS:Skill {id: $skillId})
        OPTIONAL MATCH (d:Developer)-[:HAS_SKILL]->(targetS)
        OPTIONAL MATCH (d)-[:HAS_SKILL]->(allS:Skill)
        RETURN targetS, d, collect(distinct allS) as skills
        ORDER BY d.name ASC
        `,
        { skillId }
      );

      if (result.records.length === 0) return null;

      const skillNode = mapNode<Skill>(result.records[0].get('targetS'));
      if (!skillNode) return null;

      const developers: DeveloperWithSkills[] = [];
      for (const record of result.records) {
        const devNode = record.get('d');
        if (devNode) {
          const developer = mapNode<Developer>(devNode)!;
          const skills = mapNodes<Skill>(record.get('skills'));
          developers.push({ ...developer, skills });
        }
      }

      return { skill: skillNode, developers };
    } finally {
      await session.close();
    }
  }

  /**
   * 9. GET developer recommendations based on shared skills
   */
  static async getDeveloperRecommendations(developerId: string): Promise<{ developerId: string; recommendations: DeveloperRecommendation[] } | null> {
    const driver = getDriver();
    const session = driver.session();
    try {
      // First check if target developer exists
      const checkResult = await session.run(
        `MATCH (d:Developer {id: $id}) RETURN d`,
        { id: developerId }
      );

      if (checkResult.records.length === 0) return null;

      const result = await session.run(
        `
        MATCH (d:Developer {id: $id})-[:HAS_SKILL]->(sharedS:Skill)<-[:HAS_SKILL]-(other:Developer)
        WHERE other.id <> $id
        WITH other, collect(distinct sharedS) as sharedSkills, count(distinct sharedS) as sharedCount
        OPTIONAL MATCH (other)-[:HAS_SKILL]->(allS:Skill)
        RETURN other, sharedSkills, sharedCount, collect(distinct allS) as allSkills
        ORDER BY sharedCount DESC, other.name ASC
        `,
        { id: developerId }
      );

      const recommendations: DeveloperRecommendation[] = result.records.map(record => {
        const developer = mapNode<Developer>(record.get('other'))!;
        const sharedSkills = mapNodes<Skill>(record.get('sharedSkills'));
        const sharedCountRaw = record.get('sharedCount');
        const sharedSkillCount = typeof sharedCountRaw?.toNumber === 'function' ? sharedCountRaw.toNumber() : Number(sharedCountRaw);
        const allSkills = mapNodes<Skill>(record.get('allSkills'));

        return {
          developer,
          sharedSkillCount,
          sharedSkills,
          allSkills
        };
      });

      return { developerId, recommendations };
    } finally {
      await session.close();
    }
  }
}
