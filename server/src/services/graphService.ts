import { getDriver } from '../config/database';
import { CareerMatchResult, Person, Role } from '../types';

export class GraphService {
  static async getCareerMatch(personId: string, roleId: string): Promise<CareerMatchResult | null> {
    const driver = getDriver();
    const session = driver.session();
    try {
      let result = await session.run(
        `
        MATCH (p:Developer {id: $personId})
        MATCH (r:Project {id: $roleId})
        OPTIONAL MATCH (r)-[req:REQUIRES]->(reqS:Skill)
        WITH p, r, collect(case when reqS is not null then {id: reqS.id, name: reqS.name, category: reqS.category, importance: 'Important', minimumLevel: 3} else null end) as reqSkills
        OPTIONAL MATCH (p)-[has:HAS_SKILL]->(hasS:Skill)
        WITH p, r, reqSkills, collect(case when hasS is not null then {id: hasS.id, name: hasS.name, category: hasS.category, proficiency: 4} else null end) as personSkills
        RETURN p, r, 
               [x in reqSkills WHERE x is not null] as requiredSkills, 
               [x in personSkills WHERE x is not null] as personSkills
        `,
        { personId, roleId }
      );

      if (result.records.length === 0) {
        result = await session.run(
          `
          MATCH (p:Person {id: $personId})
          MATCH (r:Role {id: $roleId})
          OPTIONAL MATCH (r)-[req:REQUIRES]->(reqS:Skill)
          WITH p, r, collect(case when reqS is not null then {id: reqS.id, name: reqS.name, category: reqS.category, importance: req.importance, minimumLevel: req.minimumLevel} else null end) as reqSkills
          OPTIONAL MATCH (p)-[has:HAS_SKILL]->(hasS:Skill)
          WITH p, r, reqSkills, collect(case when hasS is not null then {id: hasS.id, name: hasS.name, category: hasS.category, proficiency: has.proficiency} else null end) as personSkills
          RETURN p, r, 
                 [x in reqSkills WHERE x is not null] as requiredSkills, 
                 [x in personSkills WHERE x is not null] as personSkills
          `,
          { personId, roleId }
        );
      }

      if (result.records.length === 0) return null;

      const record = result.records[0];
      const rawPerson = record.get('p').properties;
      const person: Person = {
        id: rawPerson.id,
        name: rawPerson.name,
        headline: rawPerson.email || rawPerson.headline || '',
        experienceLevel: rawPerson.experience ? `${rawPerson.experience} Yrs Exp` : (rawPerson.experienceLevel || 'Senior'),
        location: rawPerson.location || 'Remote',
        bio: rawPerson.bio || `Developer with ${rawPerson.experience || 5} years of experience.`
      };

      const rawRole = record.get('r').properties;
      const role: Role = {
        id: rawRole.id,
        title: rawRole.name || rawRole.title,
        description: rawRole.description || '',
        level: 'Senior'
      };

      const requiredSkills = record.get('requiredSkills') as any[];
      const personSkills = record.get('personSkills') as any[];

      const personSkillMap = new Map<string, number>();
      personSkills.forEach((ps: any) => {
        personSkillMap.set(ps.id, ps.proficiency || 4);
      });

      let totalMaxWeight = 0;
      let totalEarnedWeight = 0;

      const matchingSkills: any[] = [];
      const missingSkills: any[] = [];

      requiredSkills.forEach((req: any) => {
        let weight = 1;
        if (req.importance === 'Core') weight = 3;
        else if (req.importance === 'Important') weight = 2;

        totalMaxWeight += weight;
        const hasProficiency = personSkillMap.get(req.id);

        if (hasProficiency !== undefined) {
          matchingSkills.push({
            id: req.id,
            name: req.name,
            proficiency: hasProficiency,
            importance: req.importance || 'Important',
            requiredMinLevel: req.minimumLevel || 3
          });

          if (hasProficiency >= (req.minimumLevel || 3)) {
            totalEarnedWeight += weight;
          } else {
            totalEarnedWeight += (hasProficiency / (req.minimumLevel || 3)) * weight;
          }
        } else {
          missingSkills.push({
            id: req.id,
            name: req.name,
            importance: req.importance || 'Important',
            requiredMinLevel: req.minimumLevel || 3
          });
        }
      });

      const matchPercentage = totalMaxWeight > 0 
        ? Math.round((totalEarnedWeight / totalMaxWeight) * 100) 
        : 100;

      return {
        person,
        role,
        matchPercentage,
        matchingSkills,
        missingSkills,
        totalRequiredSkills: requiredSkills.length
      };
    } finally {
      await session.close();
    }
  }

  static async getCareerPaths(personId: string): Promise<any[]> {
    const driver = getDriver();
    const session = driver.session();
    try {
      let result = await session.run(
        `
        MATCH (d:Developer {id: $personId})-[:HAS_SKILL]->(s1:Skill)
        MATCH (p:Project)-[:REQUIRES]->(s2:Skill)
        WHERE s1 <> s2 AND NOT (d)-[:HAS_SKILL]->(s2) AND (p)-[:REQUIRES]->(s1)
        RETURN s1.name as sourceSkill,
               s2.id as targetSkillId,
               s2.name as targetSkill,
               s2.category as targetSkillCategory,
               p.id as targetRoleId,
               p.name as targetRole,
               0.85 as relationStrength,
               'Important' as importance,
               3 as minimumLevel
        LIMIT 6
        `,
        { personId }
      );

      if (result.records.length === 0) {
        result = await session.run(
          `
          MATCH (p:Person {id: $personId})-[:HAS_SKILL]->(s1:Skill)-[rel:RELATED_TO]-(s2:Skill)<-[req:REQUIRES]-(r:Role)
          WHERE NOT (p)-[:HAS_SKILL]->(s2)
          RETURN s1.name as sourceSkill,
                 s2.id as targetSkillId,
                 s2.name as targetSkill,
                 s2.category as targetSkillCategory,
                 r.id as targetRoleId,
                 r.title as targetRole,
                 rel.strength as relationStrength,
                 req.importance as importance,
                 req.minimumLevel as minimumLevel
          ORDER BY rel.strength DESC, r.title ASC
          LIMIT 8
          `,
          { personId }
        );
      }

      return result.records.map(record => {
        const relationStrength = record.get('relationStrength');
        const minimumLevel = record.get('minimumLevel');
        return {
          sourceSkill: record.get('sourceSkill'),
          targetSkillId: record.get('targetSkillId'),
          targetSkill: record.get('targetSkill'),
          targetSkillCategory: record.get('targetSkillCategory'),
          targetRoleId: record.get('targetRoleId'),
          targetRole: record.get('targetRole'),
          relationStrength: typeof relationStrength === 'number' ? relationStrength : (relationStrength ? relationStrength.toNumber() : 0.85),
          importance: record.get('importance') || 'Important',
          minimumLevel: typeof minimumLevel === 'number' ? minimumLevel : (minimumLevel ? minimumLevel.toNumber() : 3)
        };
      });
    } finally {
      await session.close();
    }
  }

  static async getCompaniesBySkills(personId: string): Promise<any[]> {
    const driver = getDriver();
    const session = driver.session();
    try {
      let result = await session.run(
        `
        MATCH (d:Developer {id: $personId})-[:HAS_SKILL]->(s:Skill)<-[:REQUIRES]-(p:Project)-[:USES]->(t:Technology)
        RETURN t as c, collect(distinct s.name) as matchingSkills, collect(distinct p.name) as hiringRoles
        LIMIT 6
        `,
        { personId }
      );

      if (result.records.length === 0) {
        result = await session.run(
          `
          MATCH (p:Person {id: $personId})-[:HAS_SKILL]->(s:Skill)<-[req:REQUIRES]-(r:Role)<-[hires:HIRES_FOR]-(c:Company)
          RETURN c, collect(distinct s.name) as matchingSkills, collect(distinct r.title) as hiringRoles
          LIMIT 6
          `,
          { personId }
        );
      }

      return result.records.map(record => {
        const companyRaw = record.get('c').properties;
        const company = {
          id: companyRaw.id,
          name: companyRaw.name,
          description: companyRaw.description || `${companyRaw.name} technology stack`,
          size: 'Enterprise',
          website: 'https://cognodb.com'
        };
        const matchingSkills = record.get('matchingSkills');
        const hiringRoles = record.get('hiringRoles');
        return {
          company,
          matchingSkills,
          hiringRoles
        };
      });
    } finally {
      await session.close();
    }
  }

  static async getDashboardStats(): Promise<any> {
    const driver = getDriver();
    const session = driver.session();
    try {
      const result = await session.run(`
        OPTIONAL MATCH (d:Developer) WITH count(d) as devCount
        OPTIONAL MATCH (p:Person) WITH devCount, count(p) as personCount
        OPTIONAL MATCH (s:Skill) WITH devCount, personCount, count(s) as skillsCount
        OPTIONAL MATCH (r:Role) WITH devCount, personCount, skillsCount, count(r) as rolesCount
        OPTIONAL MATCH (pr:Project) WITH devCount, personCount, skillsCount, rolesCount, count(pr) as projectsCount
        OPTIONAL MATCH (c:Company) WITH devCount, personCount, skillsCount, rolesCount, projectsCount, count(c) as companiesCount
        OPTIONAL MATCH (t:Technology) WITH devCount, personCount, skillsCount, rolesCount, projectsCount, companiesCount, count(t) as techsCount
        RETURN devCount, personCount, skillsCount, rolesCount, projectsCount, companiesCount, techsCount
      `);

      if (result.records.length === 0) {
        return { people: 0, skills: 0, roles: 0, companies: 0 };
      }

      const record = result.records[0];
      const getNum = (key: string) => {
        const val = record.get(key);
        return typeof val === 'number' ? val : (val ? val.toNumber() : 0);
      };

      const devCount = getNum('devCount');
      const personCount = getNum('personCount');
      const skillsCount = getNum('skillsCount');
      const rolesCount = getNum('rolesCount');
      const projectsCount = getNum('projectsCount');
      const companiesCount = getNum('companiesCount');
      const techsCount = getNum('techsCount');

      return {
        people: devCount > 0 ? devCount : personCount,
        skills: skillsCount,
        roles: projectsCount > 0 ? projectsCount : rolesCount,
        companies: techsCount > 0 ? techsCount : companiesCount
      };
    } finally {
      await session.close();
    }
  }
}
