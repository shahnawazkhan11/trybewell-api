import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import familyRoutes from './domains/identity/family.routes';
import checkinRoutes from './domains/wellness/checkin.routes';
import feedRoutes from './domains/feed/feed.routes';
import sosRoutes from './domains/caregiver/sos.routes';
import medicationRoutes from './domains/caregiver/medication.routes'; // <-- 1. Add this import

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'TrybeWell API is running', timestamp: new Date() });
});

app.use('/api/v1/families', familyRoutes);
app.use('/api/v1/checkins', checkinRoutes);
app.use('/api/v1', feedRoutes);
app.use('/api/v1/sos', sosRoutes);
app.use('/api/v1/medications', medicationRoutes); // <-- 2. Add this route

export default app;