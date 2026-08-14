import { getDriver } from '../config/database';

export class CompaniesService {
  static async getAllCompanies(): Promise<any[]> {
    const driver = getDriver();
    const session = driver.session();
    try {
      const result = await session.run(`
        MATCH (t:Technology)
        RETURN t
        ORDER BY t.name ASC
      `);
      if (result.records.length > 0) {
        return result.records.map(record => {
          const tech = record.get('t').properties;
          return {
            id: tech.id,
            name: tech.name,
            description: `Technology ecosystem: ${tech.name} (${tech.category})`,
            size: 'Enterprise',
            website: 'https://cognodb.com',
            industryName: tech.category || 'Technology'
          };
        });
      }

      const fallbackResult = await session.run(`
        MATCH (c:Company)
        OPTIONAL MATCH (c)-[:OPERATES_IN]->(i:Industry)
        RETURN c, i.name as industryName
        ORDER BY c.name ASC
      `);
      return fallbackResult.records.map(record => {
        const company = record.get('c').properties;
        const industryName = record.get('industryName');
        return {
          ...company,
          industryName: industryName || 'Unknown'
        };
      });
    } finally {
      await session.close();
    }
  }

  static async getCompanyById(id: string): Promise<any | null> {
    const driver = getDriver();
    const session = driver.session();
    try {
      const result = await session.run(
        `
        MATCH (t:Technology {id: $id})
        OPTIONAL MATCH (p:Project)-[:USES]->(t)
        RETURN t, collect(distinct p) as projects
        `,
        { id }
      );
      if (result.records.length > 0) {
        const tech = result.records[0].get('t').properties;
        const projects = result.records[0].get('projects').map((p: any) => ({
          id: p.properties.id,
          title: p.properties.name,
          description: p.properties.description,
          level: 'Senior'
        }));
        return {
          id: tech.id,
          name: tech.name,
          description: `Technology ecosystem: ${tech.name} (${tech.category})`,
          size: 'Enterprise',
          website: 'https://cognodb.com',
          industryName: tech.category || 'Technology',
          roles: projects
        };
      }

      const fallbackResult = await session.run(
        `
        MATCH (c:Company {id: $id})
        OPTIONAL MATCH (c)-[:OPERATES_IN]->(i:Industry)
        RETURN c, i.name as industryName
        `,
        { id }
      );
      if (fallbackResult.records.length === 0) return null;
      const company = fallbackResult.records[0].get('c').properties;
      const industryName = fallbackResult.records[0].get('industryName');

      const rolesResult = await session.run(
        `
        MATCH (c:Company {id: $id})-[:HIRES_FOR]->(r:Role)
        RETURN r
        ORDER BY r.title ASC
        `,
        { id }
      );
      const roles = rolesResult.records.map(record => record.get('r').properties);

      return {
        ...company,
        industryName: industryName || 'Unknown',
        roles
      };
    } finally {
      await session.close();
    }
  }

  static async getCompanyRequiredSkills(id: string): Promise<any[]> {
    const driver = getDriver();
    const session = driver.session();
    try {
      const result = await session.run(
        `
        MATCH (p:Project)-[:USES]->(t:Technology {id: $id})
        MATCH (p)-[:REQUIRES]->(s:Skill)
        RETURN s, count(distinct p) as roleCount, collect(distinct p.name) as roles
        ORDER BY roleCount DESC, s.name ASC
        `,
        { id }
      );
      if (result.records.length > 0) {
        return result.records.map(record => {
          const skill = record.get('s').properties;
          const roleCount = record.get('roleCount');
          const roles = record.get('roles');
          return {
            ...skill,
            roleCount: typeof roleCount === 'number' ? roleCount : roleCount.toNumber(),
            roles
          };
        });
      }

      const fallbackResult = await session.run(
        `
        MATCH (c:Company {id: $id})-[:HIRES_FOR]->(r:Role)-[req:REQUIRES]->(s:Skill)
        RETURN s, count(r) as roleCount, collect(r.title) as roles
        ORDER BY roleCount DESC, s.name ASC
        `,
        { id }
      );
      return fallbackResult.records.map(record => {
        const skill = record.get('s').properties;
        const roleCount = record.get('roleCount');
        const roles = record.get('roles');
        return {
          ...skill,
          roleCount: typeof roleCount === 'number' ? roleCount : (roleCount ? roleCount.toNumber() : 1),
          roles
        };
      });
    } finally {
      await session.close();
    }
  }
}
