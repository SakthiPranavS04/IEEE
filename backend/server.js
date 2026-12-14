import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoSanitize from 'express-mongo-sanitize';
import xss from 'xss-clean';
import path from 'path';
import { fileURLToPath } from 'url';

import connectDB from './config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure .env is always loaded from backend directory regardless of cwd
dotenv.config({ path: path.resolve(__dirname, '.env') });

import documentRoutes from './routes/documentRoutes.js';
import authRoutes from './routes/authRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import eventRoutes from './routes/eventRoutes.js';
import teamRoutes from './routes/teamRoutes.js';
import announcementRoutes from './routes/announcementRoutes.js';
import feedbackRoutes from './routes/feedbackRoutes.js';
import newsletterRoutes from './routes/newsletterRoutes.js';
import joinRoutes from './routes/joinRoutes.js';
import sponsorRoutes from './routes/sponsorRoutes.js';
import galleryRoutes from './routes/galleryRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import researchRoutes from './routes/researchRoutes.js';
import requestRoutes from './routes/requestRoutes.js';
import videoRoutes from './routes/videoRoutes.js';
import societyRoutes from './routes/societyRoutes.js';
import newsletterPublicationRoutes from './routes/newsletterPublicationRoutes.js';
import achievementRoutes from './routes/achievementRoutes.js';
import committeeRoutes from './routes/committeeRoutes.js';

import { errorHandler, notFound } from './middlewares/errorMiddleware.js';

console.log(
  'MongoDB environment variable loaded:',
  !!process.env.MONGO_URI
);

console.log('Current directory =', process.cwd());

connectDB();

const app = express();



app.use(helmet({ hsts: false }));

app.use(cors());

app.use(express.json({ limit: '50mb' }));

app.use(
  express.urlencoded({
    limit: '50mb',
    extended: true
  })
);

app.use(mongoSanitize());

app.use(xss());



const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'development' ? 5000 : 1000
});

app.use('/api', limiter);



app.use('/api/auth', authRoutes);

app.use('/api/documents', documentRoutes);

app.use('/api/contact', contactRoutes);

app.use('/api/events', eventRoutes);

app.use('/api/team', teamRoutes);
app.use('/api/teams', teamRoutes);

app.use('/api/announcements', announcementRoutes);

app.use('/api/feedback', feedbackRoutes);

app.use('/api/newsletter', newsletterRoutes);

app.use('/api/join', joinRoutes);

app.use('/api/sponsors', sponsorRoutes);

app.use('/api/gallery', galleryRoutes);

app.use('/api/settings', settingsRoutes);

app.use('/api/dashboard', dashboardRoutes);

app.use('/api/research', researchRoutes);

app.use('/api/requests', requestRoutes);

app.use('/api/videos', videoRoutes);

app.use('/api/societies', societyRoutes);

app.use('/api/newsletters', newsletterPublicationRoutes);

app.use('/api/achievements', achievementRoutes);

app.use('/api/committees', committeeRoutes);

app.get('/api/health', (req, res) => {
  const state = mongoose.connection.readyState; // 1 = connected
  res.json({
    ok: state === 1,
    dbConnected: state === 1,
    readyState: state
  });
});



app.get('/', (req, res) => {
  res.send('API is running!.....');
});



app.use(notFound);

app.use(errorHandler);



const PORT = process.env.PORT || 5000;

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(
      `Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`
    );
  });
}



export default app;