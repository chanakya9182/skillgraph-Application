import { DeveloperService } from '../services/developerService';
import { SkillService } from '../services/skillService';
import { ProjectService } from '../services/projectService';
import { TechnologyService } from '../services/technologyService';
import { TraversalService } from '../services/traversalService';
import { closeDriver } from '../config/database';

async function testAllEndpoints() {
  console.log('==================================================');
  console.log('      TESTING SKILLGRAPH API QUERIES             ');
  console.log('==================================================\n');

  try {
    // 1. GET all developers with skills
    console.log('1. Testing DeveloperService.getAllDevelopers()...');
    const devs = await DeveloperService.getAllDevelopers();
    console.log(`   -> Found ${devs.length} developers. Example:`, devs[0]?.name, `(Skills: ${devs[0]?.skills.length})`);

    // 2. GET all skills
    console.log('\n2. Testing SkillService.getAllSkills()...');
    const skills = await SkillService.getAllSkills();
    console.log(`   -> Found ${skills.length} skills. Example:`, skills[0]?.name, `(${skills[0]?.category})`);

    // 3. GET all projects with technologies
    console.log('\n3. Testing ProjectService.getAllProjects()...');
    const projects = await ProjectService.getAllProjects();
    console.log(`   -> Found ${projects.length} projects. Example:`, projects[0]?.name, `(Techs: ${projects[0]?.technologies.length})`);

    // 4. GET all technologies
    console.log('\n4. Testing TechnologyService.getAllTechnologies()...');
    const techs = await TechnologyService.getAllTechnologies();
    console.log(`   -> Found ${techs.length} technologies. Example:`, techs[0]?.name, `(${techs[0]?.category})`);

    // 5. GET developer by ID
    const targetDevId = devs[0]?.id || 'dev_alice';
    console.log(`\n5. Testing DeveloperService.getDeveloperById('${targetDevId}')...`);
    const devDetail = await DeveloperService.getDeveloperById(targetDevId);
    console.log(`   -> Developer: ${devDetail?.name}, Skills: ${devDetail?.skills.length}, Projects: ${devDetail?.projects.length}`);

    // 6. GET projects requiring a skill
    const targetSkillId = skills[0]?.id || 'sk_ts';
    console.log(`\n6. Testing ProjectService.getProjectsByRequiredSkill('${targetSkillId}')...`);
    const projectsReqSkill = await ProjectService.getProjectsByRequiredSkill(targetSkillId);
    console.log(`   -> Skill: ${projectsReqSkill?.skill.name}, Required by ${projectsReqSkill?.projects.length} project(s)`);

    // 7. GET developers with a skill
    console.log(`\n7. Testing DeveloperService.getDevelopersBySkill('${targetSkillId}')...`);
    const devsWithSkill = await DeveloperService.getDevelopersBySkill(targetSkillId);
    console.log(`   -> Skill: ${devsWithSkill?.skill.name}, Possessed by ${devsWithSkill?.developers.length} developer(s)`);

    // 8. GET technology graph traversal
    const targetTechId = techs[0]?.id || 'tech_neo4j';
    console.log(`\n8. Testing TraversalService.getTechnologyTraversal('${targetTechId}')...`);
    const traversal = await TraversalService.getTechnologyTraversal(targetTechId);
    console.log(`   -> Technology: ${traversal?.technology.name}, Found ${traversal?.traversals.length} traversal path(s)`);
    if (traversal?.traversals.length) {
      const sample = traversal.traversals[0];
      console.log(`      Path sample: ${sample.developer.name} -> HAS_SKILL -> ${sample.skill.name} <- REQUIRES <- ${sample.project.name} -> USES -> ${traversal.technology.name}`);
    }

    // 9. GET developer recommendations
    console.log(`\n9. Testing DeveloperService.getDeveloperRecommendations('${targetDevId}')...`);
    const recs = await DeveloperService.getDeveloperRecommendations(targetDevId);
    console.log(`   -> Target Developer ID: ${recs?.developerId}, Received ${recs?.recommendations.length} recommendation(s)`);
    if (recs?.recommendations.length) {
      const topRec = recs.recommendations[0];
      console.log(`      Top recommendation: ${topRec.developer.name} (Shares ${topRec.sharedSkillCount} skill(s): ${topRec.sharedSkills.map(s => s.name).join(', ')})`);
    }

    console.log('\n==================================================');
    console.log('     ALL 9 API QUERIES PASSED SUCCESSFULLY!       ');
    console.log('==================================================');
  } catch (error) {
    console.error('❌ Error during API query testing:', error);
  } finally {
    await closeDriver();
  }
}

testAllEndpoints();
