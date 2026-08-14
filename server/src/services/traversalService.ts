import { getDriver } from '../config/database';
import { mapNode } from '../utils/neo4jHelper';
import { Technology, Project, Skill, Developer } from '../types';

export interface TraversalPath {
  project: Project;
  skill: Skill;
  developer: Developer;
}

export interface TechnologyTraversalResult {
  technology: Technology;
  traversals: TraversalPath[];
}

export class TraversalService {
  /**
   * 8. GET graph traversal results for a given technology using:
   * Developer -> HAS_SKILL -> Skill <- REQUIRES <- Project -> USES -> Technology
   */
  static async getTechnologyTraversal(techId: string): Promise<TechnologyTraversalResult | null> {
    const driver = getDriver();
    const session = driver.session();
    try {
      const result = await session.run(
        `
        MATCH (t:Technology {id: $techId})
        OPTIONAL MATCH (d:Developer)-[:HAS_SKILL]->(s:Skill)<-[:REQUIRES]-(p:Project)-[:USES]->(t)
        RETURN t, p, s, d
        ORDER BY p.name ASC, d.name ASC
        `,
        { techId }
      );

      if (result.records.length === 0) return null;

      const techNode = mapNode<Technology>(result.records[0].get('t'));
      if (!techNode) return null;

      const traversals: TraversalPath[] = [];
      const seenPaths = new Set<string>();

      for (const record of result.records) {
        const pNode = record.get('p');
        const sNode = record.get('s');
        const dNode = record.get('d');

        if (pNode && sNode && dNode) {
          const project = mapNode<Project>(pNode)!;
          const skill = mapNode<Skill>(sNode)!;
          const developer = mapNode<Developer>(dNode)!;

          const pathKey = `${project.id}-${skill.id}-${developer.id}`;
          if (!seenPaths.has(pathKey)) {
            seenPaths.add(pathKey);
            traversals.push({ project, skill, developer });
          }
        }
      }

      return { technology: techNode, traversals };
    } finally {
      await session.close();
    }
  }
}
