import { getDriver } from '../config/database';

export class PeopleService {
  static async getAllPeople(): Promise<any[]> {
    const driver = getDriver();
    const session = driver.session();
    try {
      const result = await session.run(`
        MATCH (d:Developer)
        OPTIONAL MATCH (d)-[:HAS_SKILL]->(s:Skill)
        RETURN d, count(distinct s) as skillCount
        ORDER BY d.name ASC
      `);

      if (result.records.length > 0) {
        return result.records.map(record => {
          const dev = record.get('d').properties;
          const skillCountRaw = record.get('skillCount');
          const skillCount = typeof skillCountRaw === 'number' ? skillCountRaw : skillCountRaw.toNumber();
          return {
            id: dev.id,
            name: dev.name,
            headline: dev.email,
            experienceLevel: `${dev.experience || 5} Yrs Exp`,
            location: 'Remote',
            bio: `Software Developer with ${dev.experience || 5} years of experience building graph and web applications.`,
            skillCount
          };
        });
      }

      const fallbackResult = await session.run(`
        MATCH (p:Person)
        OPTIONAL MATCH (p)-[:HAS_SKILL]->(s:Skill)
        RETURN p, count(distinct s) as skillCount
        ORDER BY p.name ASC
      `);
      return fallbackResult.records.map(record => {
        const person = record.get('p').properties;
        const skillCount = record.get('skillCount');
        return {
          ...person,
          skillCount: typeof skillCount === 'number' ? skillCount : skillCount.toNumber()
        };
      });
    } finally {
      await session.close();
    }
  }

  static async getPersonById(id: string): Promise<any | null> {
    const driver = getDriver();
    const session = driver.session();
    try {
      const result = await session.run(
        `
        MATCH (d:Developer {id: $id})
        RETURN d
        `,
        { id }
      );
      if (result.records.length > 0) {
        const dev = result.records[0].get('d').properties;
        return {
          id: dev.id,
          name: dev.name,
          headline: dev.email,
          experienceLevel: `${dev.experience || 5} Yrs Exp`,
          location: 'Remote',
          bio: `Software Developer with ${dev.experience || 5} years of experience building graph and web applications.`
        };
      }

      const fallbackResult = await session.run(
        `
        MATCH (p:Person {id: $id})
        RETURN p
        `,
        { id }
      );
      if (fallbackResult.records.length === 0) return null;
      return fallbackResult.records[0].get('p').properties;
    } finally {
      await session.close();
    }
  }

  static async getPersonSkills(id: string): Promise<any[]> {
    const driver = getDriver();
    const session = driver.session();
    try {
      const result = await session.run(
        `
        MATCH (d:Developer {id: $id})-[:HAS_SKILL]->(s:Skill)
        RETURN s
        ORDER BY s.name ASC
        `,
        { id }
      );
      if (result.records.length > 0) {
        return result.records.map(record => record.get('s').properties);
      }

      const fallbackResult = await session.run(
        `
        MATCH (p:Person {id: $id})-[h:HAS_SKILL]->(s:Skill)
        RETURN s, h.proficiency as proficiency
        ORDER BY s.name ASC
        `,
        { id }
      );
      return fallbackResult.records.map(record => {
        const skill = record.get('s').properties;
        const proficiency = record.get('proficiency');
        return {
          ...skill,
          proficiency: typeof proficiency === 'number' ? proficiency : (proficiency ? proficiency.toNumber() : 4)
        };
      });
    } finally {
      await session.close();
    }
  }

  static async getSimilarPeople(id: string): Promise<any[]> {
    const driver = getDriver();
    const session = driver.session();
    try {
      const result = await session.run(
        `
        MATCH (d:Developer {id: $id})-[:HAS_SKILL]->(s:Skill)<-[:HAS_SKILL]-(other:Developer)
        WHERE other.id <> $id
        RETURN other, collect(distinct s.name) as sharedSkills, count(distinct s) as sharedCount
        ORDER BY sharedCount DESC
        LIMIT 5
        `,
        { id }
      );
      if (result.records.length > 0) {
        return result.records.map(record => {
          const dev = record.get('other').properties;
          const sharedSkills = record.get('sharedSkills');
          const sharedCountRaw = record.get('sharedCount');
          const sharedCount = typeof sharedCountRaw === 'number' ? sharedCountRaw : sharedCountRaw.toNumber();
          return {
            person: {
              id: dev.id,
              name: dev.name,
              headline: dev.email,
              experienceLevel: `${dev.experience || 5} Yrs Exp`,
              location: 'Remote',
              bio: `Software Developer with ${dev.experience || 5} years of experience.`
            },
            sharedSkills,
            sharedCount
          };
        });
      }

      const fallbackResult = await session.run(
        `
        MATCH (p:Person {id: $id})-[:HAS_SKILL]->(s:Skill)<-[:HAS_SKILL]-(other:Person)
        RETURN other, collect(s.name) as sharedSkills, count(s) as sharedCount
        ORDER BY sharedCount DESC
        LIMIT 5
        `,
        { id }
      );
      return fallbackResult.records.map(record => {
        const other = record.get('other').properties;
        const sharedSkills = record.get('sharedSkills');
        const sharedCount = record.get('sharedCount');
        return {
          person: other,
          sharedSkills,
          sharedCount: typeof sharedCount === 'number' ? sharedCount : sharedCount.toNumber()
        };
      });
    } finally {
      await session.close();
    }
  }
}
