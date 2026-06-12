import app from './app';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';
import path from 'path';

dotenv.config();

// Load the Swagger YAML contract file
const swaggerDocument = YAML.load(path.join(__dirname, '../swagger.yaml'));

// Serve the interactive API documentation dashboard
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 TrybeWell Server is running on http://localhost:${PORT}`);
  console.log(`📑 API Documentation available at http://localhost:${PORT}/api-docs`);
});