import { getDriver } from '../config/database';
import { mapNode, mapNodes } from '../utils/neo4jHelper';
import { Technology } from '../types';

export class TechnologyService {
  /**
   * 4. GET all technologies
   */
  static async getAllTechnologies(): Promise<Technology[]> {
    const driver = getDriver();
    const session = driver.session();
    try {
      const result = await session.run(`
        MATCH (t:Technology)
        RETURN t
        ORDER BY t.name ASC
      `);

      return mapNodes<Technology>(result.records.map(record => record.get('t')));
    } finally {
      await session.close();
    }
  }

  /**
   * Get technology by ID
   */
  static async getTechnologyById(id: string): Promise<Technology | null> {
    const driver = getDriver();
    const session = driver.session();
    try {
      const result = await session.run(
        `
        MATCH (t:Technology {id: $id})
        RETURN t
        `,
        { id }
      );

      if (result.records.length === 0) return null;
      return mapNode<Technology>(result.records[0].get('t'));
    } finally {
      await session.close();
    }
  }
}
