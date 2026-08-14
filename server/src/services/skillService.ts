import { getDriver } from '../config/database';
import { mapNode, mapNodes } from '../utils/neo4jHelper';
import { Skill } from '../types';

export class SkillService {
  /**
   * 2. GET all skills
   */
  static async getAllSkills(): Promise<Skill[]> {
    const driver = getDriver();
    const session = driver.session();
    try {
      const result = await session.run(`
        MATCH (s:Skill)
        RETURN s
        ORDER BY s.name ASC
      `);

      return mapNodes<Skill>(result.records.map(record => record.get('s')));
    } finally {
      await session.close();
    }
  }

  /**
   * Get skill by ID
   */
  static async getSkillById(id: string): Promise<Skill | null> {
    const driver = getDriver();
    const session = driver.session();
    try {
      const result = await session.run(
        `
        MATCH (s:Skill {id: $id})
        RETURN s
        `,
        { id }
      );

      if (result.records.length === 0) return null;
      return mapNode<Skill>(result.records[0].get('s'));
    } finally {
      await session.close();
    }
  }
}
