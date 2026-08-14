import { getDriver } from '../config/database';
import { Role } from '../types';

export class RolesService {
  static async getAllRoles(): Promise<Role[]> {
    const driver = getDriver();
    const session = driver.session();
    try {
      const result = await session.run(`
        MATCH (p:Project)
        RETURN p
        ORDER BY p.name ASC
      `);
      if (result.records.length > 0) {
        return result.records.map(record => {
          const proj = record.get('p').properties;
          return {
            id: proj.id,
            title: proj.name,
            description: proj.description,
            level: 'Senior'
          };
        });
      }

      const fallbackResult = await session.run(`
        MATCH (r:Role)
        RETURN r
        ORDER BY r.title ASC
      `);
      return fallbackResult.records.map(record => record.get('r').properties as Role);
    } finally {
      await session.close();
    }
  }

  static async getRoleById(id: string): Promise<Role | null> {
    const driver = getDriver();
    const session = driver.session();
    try {
      const result = await session.run(
        `
        MATCH (p:Project {id: $id})
        RETURN p
        `,
        { id }
      );
      if (result.records.length > 0) {
        const proj = result.records[0].get('p').properties;
        return {
          id: proj.id,
          title: proj.name,
          description: proj.description,
          level: 'Senior'
        };
      }

      const fallbackResult = await session.run(
        `
        MATCH (r:Role {id: $id})
        RETURN r
        `,
        { id }
      );
      if (fallbackResult.records.length === 0) return null;
      return fallbackResult.records[0].get('r').properties as Role;
    } finally {
      await session.close();
    }
  }

  static async getRoleSkills(id: string): Promise<any[]> {
    const driver = getDriver();
    const session = driver.session();
    try {
      const result = await session.run(
        `
        MATCH (p:Project {id: $id})-[:REQUIRES]->(s:Skill)
        RETURN s, 'Important' as importance, 3 as minimumLevel
        ORDER BY s.name ASC
        `,
        { id }
      );
      if (result.records.length > 0) {
        return result.records.map(record => {
          const skill = record.get('s').properties;
          return {
            ...skill,
            importance: 'Important',
            minimumLevel: 3
          };
        });
      }

      const fallbackResult = await session.run(
        `
        MATCH (r:Role {id: $id})-[req:REQUIRES]->(s:Skill)
        RETURN s, req.importance as importance, req.minimumLevel as minimumLevel
        ORDER BY s.name ASC
        `,
        { id }
      );
      return fallbackResult.records.map(record => {
        const skill = record.get('s').properties;
        const importance = record.get('importance');
        const minimumLevel = record.get('minimumLevel');
        return {
          ...skill,
          importance,
          minimumLevel: typeof minimumLevel === 'number' ? minimumLevel : (minimumLevel ? minimumLevel.toNumber() : 3)
        };
      });
    } finally {
      await session.close();
    }
  }
}
