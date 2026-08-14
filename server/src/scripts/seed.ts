import { getDriver, verifyDatabaseConnection, closeDriver } from '../config/database';

async function runSeed() {
  console.log('[Seed] Starting SkillGraph database seeding process...');

  const connected = await verifyDatabaseConnection();
  if (!connected) {
    console.error('[Seed] Database connectivity check failed. Seeding aborted.');
    process.exit(1);
  }

  const driver = getDriver();
  const session = driver.session();

  try {
    // 1. Clear application seed data
    console.log('[Seed] Clearing existing Developer, Skill, Project, and Technology nodes...');
    await session.run(`
      MATCH (n) 
      WHERE n:Developer OR n:Skill OR n:Project OR n:Technology 
      DETACH DELETE n
    `);
    console.log('[Seed] Application graph data cleared successfully.');

    // 2. Define Node Data Sets
    const developers = [
      { id: 'dev_alice', name: 'Alice Smith', email: 'alice.smith@example.com', experience: 6 },
      { id: 'dev_bob', name: 'Bob Jones', email: 'bob.jones@example.com', experience: 8 },
      { id: 'dev_charlie', name: 'Charlie Brown', email: 'charlie.brown@example.com', experience: 4 },
      { id: 'dev_diana', name: 'Diana Prince', email: 'diana.prince@example.com', experience: 5 },
      { id: 'dev_evan', name: 'Evan Wright', email: 'evan.wright@example.com', experience: 3 },
      { id: 'dev_fiona', name: 'Fiona Gallagher', email: 'fiona.g@example.com', experience: 7 },
      { id: 'dev_george', name: 'George Clark', email: 'george.clark@example.com', experience: 2 },
      { id: 'dev_hannah', name: 'Hannah Abbott', email: 'hannah.a@example.com', experience: 5 }
    ];

    const skills = [
      { id: 'sk_ts', name: 'TypeScript', category: 'Programming Language' },
      { id: 'sk_python', name: 'Python', category: 'Programming Language' },
      { id: 'sk_react', name: 'React', category: 'Frontend Framework' },
      { id: 'sk_neo4j', name: 'Neo4j Cypher', category: 'Database Query Language' },
      { id: 'sk_node', name: 'Node.js', category: 'Backend Runtime' },
      { id: 'sk_graphql', name: 'GraphQL', category: 'API Specification' },
      { id: 'sk_docker', name: 'Docker', category: 'DevOps & Containerization' },
      { id: 'sk_pytorch', name: 'PyTorch', category: 'Machine Learning Framework' }
    ];

    const projects = [
      { id: 'proj_skillgraph', name: 'SkillGraph Platform', description: 'Graph-powered career skill matching and path analysis engine' },
      { id: 'proj_ai_assistant', name: 'AI Knowledge Assistant', description: 'Retrieval-augmented intelligent Q&A and documentation assistant' },
      { id: 'proj_cloud_ops', name: 'Cloud Orchestrator', description: 'Automated container orchestration and cloud deployment pipeline' },
      { id: 'proj_data_pipeline', name: 'Real-Time Data Pipeline', description: 'Scalable event streaming and analytics processing platform' },
      { id: 'proj_fin_dash', name: 'Financial Analytics Dashboard', description: 'Interactive real-time financial tracking and forecasting UI' }
    ];

    const technologies = [
      { id: 'tech_neo4j', name: 'Neo4j Database', category: 'Graph Database' },
      { id: 'tech_nextjs', name: 'Next.js', category: 'Web Framework' },
      { id: 'tech_express', name: 'Express.js', category: 'Backend Server Framework' },
      { id: 'tech_redis', name: 'Redis Cache', category: 'In-Memory Store' },
      { id: 'tech_docker', name: 'Docker Containers', category: 'Infrastructure Container' },
      { id: 'tech_pytorch', name: 'PyTorch Engine', category: 'AI/ML Library' },
      { id: 'tech_aws', name: 'AWS Cloud Services', category: 'Cloud Infrastructure' }
    ];

    // 3. Define Relationship Data Sets
    const hasSkills = [
      // Alice
      { developerId: 'dev_alice', skillId: 'sk_ts' },
      { developerId: 'dev_alice', skillId: 'sk_react' },
      { developerId: 'dev_alice', skillId: 'sk_node' },
      { developerId: 'dev_alice', skillId: 'sk_graphql' },

      // Bob
      { developerId: 'dev_bob', skillId: 'sk_neo4j' },
      { developerId: 'dev_bob', skillId: 'sk_docker' },
      { developerId: 'dev_bob', skillId: 'sk_node' },
      { developerId: 'dev_bob', skillId: 'sk_ts' },

      // Charlie
      { developerId: 'dev_charlie', skillId: 'sk_python' },
      { developerId: 'dev_charlie', skillId: 'sk_pytorch' },
      { developerId: 'dev_charlie', skillId: 'sk_neo4j' },

      // Diana
      { developerId: 'dev_diana', skillId: 'sk_ts' },
      { developerId: 'dev_diana', skillId: 'sk_react' },
      { developerId: 'dev_diana', skillId: 'sk_graphql' },
      { developerId: 'dev_diana', skillId: 'sk_node' },

      // Evan
      { developerId: 'dev_evan', skillId: 'sk_python' },
      { developerId: 'dev_evan', skillId: 'sk_docker' },
      { developerId: 'dev_evan', skillId: 'sk_node' },

      // Fiona
      { developerId: 'dev_fiona', skillId: 'sk_neo4j' },
      { developerId: 'dev_fiona', skillId: 'sk_python' },
      { developerId: 'dev_fiona', skillId: 'sk_ts' },
      { developerId: 'dev_fiona', skillId: 'sk_docker' },

      // George
      { developerId: 'dev_george', skillId: 'sk_ts' },
      { developerId: 'dev_george', skillId: 'sk_react' },

      // Hannah
      { developerId: 'dev_hannah', skillId: 'sk_python' },
      { developerId: 'dev_hannah', skillId: 'sk_pytorch' },
      { developerId: 'dev_hannah', skillId: 'sk_graphql' }
    ];

    const worksOn = [
      { developerId: 'dev_alice', projectId: 'proj_skillgraph' },
      { developerId: 'dev_alice', projectId: 'proj_fin_dash' },
      { developerId: 'dev_bob', projectId: 'proj_skillgraph' },
      { developerId: 'dev_bob', projectId: 'proj_cloud_ops' },
      { developerId: 'dev_charlie', projectId: 'proj_ai_assistant' },
      { developerId: 'dev_charlie', projectId: 'proj_data_pipeline' },
      { developerId: 'dev_diana', projectId: 'proj_skillgraph' },
      { developerId: 'dev_diana', projectId: 'proj_fin_dash' },
      { developerId: 'dev_evan', projectId: 'proj_cloud_ops' },
      { developerId: 'dev_fiona', projectId: 'proj_data_pipeline' },
      { developerId: 'dev_fiona', projectId: 'proj_skillgraph' },
      { developerId: 'dev_george', projectId: 'proj_fin_dash' },
      { developerId: 'dev_hannah', projectId: 'proj_ai_assistant' }
    ];

    const usesTech = [
      { projectId: 'proj_skillgraph', techId: 'tech_neo4j' },
      { projectId: 'proj_skillgraph', techId: 'tech_express' },
      { projectId: 'proj_skillgraph', techId: 'tech_nextjs' },
      { projectId: 'proj_ai_assistant', techId: 'tech_pytorch' },
      { projectId: 'proj_ai_assistant', techId: 'tech_neo4j' },
      { projectId: 'proj_ai_assistant', techId: 'tech_express' },
      { projectId: 'proj_cloud_ops', techId: 'tech_docker' },
      { projectId: 'proj_cloud_ops', techId: 'tech_aws' },
      { projectId: 'proj_data_pipeline', techId: 'tech_redis' },
      { projectId: 'proj_data_pipeline', techId: 'tech_neo4j' },
      { projectId: 'proj_data_pipeline', techId: 'tech_aws' },
      { projectId: 'proj_fin_dash', techId: 'tech_nextjs' },
      { projectId: 'proj_fin_dash', techId: 'tech_express' }
    ];

    const knowsDevs = [
      { fromId: 'dev_alice', toId: 'dev_bob' },
      { fromId: 'dev_alice', toId: 'dev_diana' },
      { fromId: 'dev_bob', toId: 'dev_fiona' },
      { fromId: 'dev_charlie', toId: 'dev_hannah' },
      { fromId: 'dev_charlie', toId: 'dev_fiona' },
      { fromId: 'dev_diana', toId: 'dev_george' },
      { fromId: 'dev_evan', toId: 'dev_bob' },
      { fromId: 'dev_fiona', toId: 'dev_alice' }
    ];

    const requiresSkills = [
      { projectId: 'proj_skillgraph', skillId: 'sk_ts' },
      { projectId: 'proj_skillgraph', skillId: 'sk_neo4j' },
      { projectId: 'proj_skillgraph', skillId: 'sk_react' },
      { projectId: 'proj_skillgraph', skillId: 'sk_node' },
      { projectId: 'proj_ai_assistant', skillId: 'sk_python' },
      { projectId: 'proj_ai_assistant', skillId: 'sk_pytorch' },
      { projectId: 'proj_ai_assistant', skillId: 'sk_neo4j' },
      { projectId: 'proj_cloud_ops', skillId: 'sk_docker' },
      { projectId: 'proj_cloud_ops', skillId: 'sk_node' },
      { projectId: 'proj_data_pipeline', skillId: 'sk_neo4j' },
      { projectId: 'proj_data_pipeline', skillId: 'sk_python' },
      { projectId: 'proj_data_pipeline', skillId: 'sk_docker' },
      { projectId: 'proj_fin_dash', skillId: 'sk_react' },
      { projectId: 'proj_fin_dash', skillId: 'sk_ts' },
      { projectId: 'proj_fin_dash', skillId: 'sk_graphql' }
    ];

    // 4. Create Nodes Using Parameterized Cypher Queries
    console.log('[Seed] Creating Developer nodes...');
    await session.run(`
      UNWIND $developers AS item
      MERGE (d:Developer {id: item.id})
      SET d.name = item.name, d.email = item.email, d.experience = item.experience
    `, { developers });

    console.log('[Seed] Creating Skill nodes...');
    await session.run(`
      UNWIND $skills AS item
      MERGE (s:Skill {id: item.id})
      SET s.name = item.name, s.category = item.category
    `, { skills });

    console.log('[Seed] Creating Project nodes...');
    await session.run(`
      UNWIND $projects AS item
      MERGE (p:Project {id: item.id})
      SET p.name = item.name, p.description = item.description
    `, { projects });

    console.log('[Seed] Creating Technology nodes...');
    await session.run(`
      UNWIND $technologies AS item
      MERGE (t:Technology {id: item.id})
      SET t.name = item.name, t.category = item.category
    `, { technologies });

    // 5. Create Relationships Using Parameterized Cypher Queries
    console.log('[Seed] Creating HAS_SKILL relationships...');
    await session.run(`
      UNWIND $hasSkills AS rel
      MATCH (d:Developer {id: rel.developerId})
      MATCH (s:Skill {id: rel.skillId})
      MERGE (d)-[:HAS_SKILL]->(s)
    `, { hasSkills });

    console.log('[Seed] Creating WORKS_ON relationships...');
    await session.run(`
      UNWIND $worksOn AS rel
      MATCH (d:Developer {id: rel.developerId})
      MATCH (p:Project {id: rel.projectId})
      MERGE (d)-[:WORKS_ON]->(p)
    `, { worksOn });

    console.log('[Seed] Creating USES relationships...');
    await session.run(`
      UNWIND $usesTech AS rel
      MATCH (p:Project {id: rel.projectId})
      MATCH (t:Technology {id: rel.techId})
      MERGE (p)-[:USES]->(t)
    `, { usesTech });

    console.log('[Seed] Creating KNOWS relationships...');
    await session.run(`
      UNWIND $knowsDevs AS rel
      MATCH (d1:Developer {id: rel.fromId})
      MATCH (d2:Developer {id: rel.toId})
      MERGE (d1)-[:KNOWS]->(d2)
    `, { knowsDevs });

    console.log('[Seed] Creating REQUIRES relationships...');
    await session.run(`
      UNWIND $requiresSkills AS rel
      MATCH (p:Project {id: rel.projectId})
      MATCH (s:Skill {id: rel.skillId})
      MERGE (p)-[:REQUIRES]->(s)
    `, { requiresSkills });

    // 6. Query Summary Statistics
    const summaryResult = await session.run(`
      OPTIONAL MATCH (d:Developer) WITH count(d) AS developersCount
      OPTIONAL MATCH (s:Skill) WITH developersCount, count(s) AS skillsCount
      OPTIONAL MATCH (p:Project) WITH developersCount, skillsCount, count(p) AS projectsCount
      OPTIONAL MATCH (t:Technology) WITH developersCount, skillsCount, projectsCount, count(t) AS technologiesCount
      OPTIONAL MATCH ()-[r1:HAS_SKILL]->() WITH developersCount, skillsCount, projectsCount, technologiesCount, count(r1) AS hasSkillCount
      OPTIONAL MATCH ()-[r2:WORKS_ON]->() WITH developersCount, skillsCount, projectsCount, technologiesCount, hasSkillCount, count(r2) AS worksOnCount
      OPTIONAL MATCH ()-[r3:USES]->() WITH developersCount, skillsCount, projectsCount, technologiesCount, hasSkillCount, worksOnCount, count(r3) AS usesCount
      OPTIONAL MATCH ()-[r4:KNOWS]->() WITH developersCount, skillsCount, projectsCount, technologiesCount, hasSkillCount, worksOnCount, usesCount, count(r4) AS knowsCount
      OPTIONAL MATCH ()-[r5:REQUIRES]->() WITH developersCount, skillsCount, projectsCount, technologiesCount, hasSkillCount, worksOnCount, usesCount, knowsCount, count(r5) AS requiresCount
      RETURN developersCount, skillsCount, projectsCount, technologiesCount, hasSkillCount, worksOnCount, usesCount, knowsCount, requiresCount
    `);

    const record = summaryResult.records[0];
    const getNum = (field: string) => {
      const val = record ? record.get(field) : 0;
      return typeof val?.toNumber === 'function' ? val.toNumber() : Number(val);
    };

    console.log('\n==================================================');
    console.log('       SKILLGRAPH SEED SUMMARY REPORT             ');
    console.log('==================================================');
    console.log(` Nodes Created:`);
    console.log(`   - Developer:   ${getNum('developersCount')}`);
    console.log(`   - Skill:       ${getNum('skillsCount')}`);
    console.log(`   - Project:     ${getNum('projectsCount')}`);
    console.log(`   - Technology:  ${getNum('technologiesCount')}`);
    console.log(` Relationships Created:`);
    console.log(`   - HAS_SKILL:   ${getNum('hasSkillCount')}`);
    console.log(`   - WORKS_ON:    ${getNum('worksOnCount')}`);
    console.log(`   - USES:        ${getNum('usesCount')}`);
    console.log(`   - KNOWS:       ${getNum('knowsCount')}`);
    console.log(`   - REQUIRES:    ${getNum('requiresCount')}`);
    console.log('==================================================\n');

    console.log('[Seed] Seeding completed successfully!');
  } catch (error) {
    console.error('[Seed] Error during seeding:', error);
  } finally {
    await session.close();
    await closeDriver();
  }
}

runSeed();
