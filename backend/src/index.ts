import express from 'express';
import cors from 'cors';
import jobsRouter from './routes/jobs';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.use('/api/jobs', jobsRouter);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`URL Checker API запущен на порту ${PORT}`);
});

export default app;
