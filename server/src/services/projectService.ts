import { getDriver } from '../config/database';
import { mapNode, mapNodes } from '../utils/neo4jHelper';
import { Project, Technology, Skill } from '../types';

export interface ProjectWithTechnologies extends Project {
  technologies: Technology[];
}

export class ProjectService {
  /**
   * 3. GET all projects with their technologies
   */
  static async getAllProjects(): Promise<ProjectWithTechnologies[]> {
    const driver = getDriver();
    const session = driver.session();
    try {
      const result = await session.run(`
        MATCH (p:Project)
        OPTIONAL MATCH (p)-[:USES]->(t:Technology)
        RETURN p, collect(distinct t) as technologies
        ORDER BY p.name ASC
      `);

      return result.records.map(record => {
        const project = mapNode<Project>(record.get('p'))!;
        const technologies = mapNodes<Technology>(record.get('technologies'));
        return { ...project, technologies };
      });
    } finally {
      await session.close();
    }
  }

  /**
   * 6. GET projects that require a given skill
   */
  static async getProjectsByRequiredSkill(skillId: string): Promise<{ skill: Skill; projects: ProjectWithTechnologies[] } | null> {
    const driver = getDriver();
    const session = driver.session();
    try {
      const result = await session.run(
        `
        MATCH (targetS:Skill {id: $skillId})
        OPTIONAL MATCH (p:Project)-[:REQUIRES]->(targetS)
        OPTIONAL MATCH (p)-[:USES]->(t:Technology)
        RETURN targetS, p, collect(distinct t) as technologies
        ORDER BY p.name ASC
        `,
        { skillId }
      );

      if (result.records.length === 0) return null;

      const skillNode = mapNode<Skill>(result.records[0].get('targetS'));
      if (!skillNode) return null;

      const projects: ProjectWithTechnologies[] = [];
      for (const record of result.records) {
        const projNode = record.get('p');
        if (projNode) {
          const project = mapNode<Project>(projNode)!;
          const technologies = mapNodes<Technology>(record.get('technologies'));
          projects.push({ ...project, technologies });
        }
      }

      return { skill: skillNode, projects };
    } finally {
      await session.close();
    }
  }
}
