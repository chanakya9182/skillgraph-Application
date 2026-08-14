import express from 'express';
import cors from 'cors';
import developersRoutes from './routes/developers';
import skillsRoutes from './routes/skills';
import projectsRoutes from './routes/projects';
import technologiesRoutes from './routes/technologies';
import peopleRoutes from './routes/people';
import rolesRoutes from './routes/roles';
import companiesRoutes from './routes/companies';
import graphRoutes from './routes/graph';
import healthRoutes from './routes/health';
import { errorHandler } from './middleware/errorHandler';

const app = express();

app.use(cors());
app.use(express.json());

// Route bindings
app.use('/api/developers', developersRoutes);
app.use('/api/skills', skillsRoutes);
app.use('/api/projects', projectsRoutes);
app.use('/api/technologies', technologiesRoutes);
app.use('/api/people', peopleRoutes);
app.use('/api/roles', rolesRoutes);
app.use('/api/companies', companiesRoutes);
app.use('/api/graph', graphRoutes);
app.use('/api/health', healthRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ success: true, status: 'healthy', message: 'SkillGraph API is running.' });
});

// Error handling middleware
app.use(errorHandler);

export default app;


