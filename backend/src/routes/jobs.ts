import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { JOB_STATUS } from '../constants';
import { addJob, getJob, getJobs, cancelJob, toSummary } from '../store';
import { processJob } from '../services/processor';
import { CreateJobRequest, Job } from '../types';

const router = Router();

router.post('/', (req: Request, res: Response): void => {
  const { urls } = req.body as CreateJobRequest;

  if (!Array.isArray(urls) || urls.length === 0) {
    res
      .status(400)
      .json({ error: 'Массив URLs обязателен и не может быть пустым' });
    return;
  }

  const validUrls = urls.filter(
    (u): u is string => typeof u === 'string' && u.trim().length > 0
  );

  if (validUrls.length === 0) {
    res.status(400).json({ error: 'Требуется хотя бы один валидный URL' });
    return;
  }

  const job: Job = {
    id: uuidv4(),
    urls: validUrls.map((url) => ({
      url: url.trim(),
      status: JOB_STATUS.PENDING,
    })),
    status: JOB_STATUS.PENDING,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  addJob(job);

  processJob(job.id).catch((err) => {
    console.error(`Job ${job.id} processing error:`, err);
    const j = getJob(job.id);
    if (j && j.status === JOB_STATUS.IN_PROGRESS) {
      j.status = JOB_STATUS.FAILED;
      j.updatedAt = new Date().toISOString();
    }
  });

  res.status(201).json({ jobId: job.id });
});

router.get('/', (_req: Request, res: Response): void => {
  const allJobs = getJobs();
  allJobs.sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  const summaries = allJobs.map(toSummary);
  res.json(summaries);
});

router.get('/:id', (req: Request, res: Response): void => {
  const job = getJob(req.params.id as string);
  if (!job) {
    res.status(404).json({ error: 'Задание не найдено' });
    return;
  }
  res.json(job);
});

router.delete('/:id', (req: Request, res: Response): void => {
  const cancelled = cancelJob(req.params.id as string);
  if (!cancelled) {
    res
      .status(404)
      .json({ error: 'Задание не найдено или уже в конечном статусе' });
    return;
  }
  res.json({ message: 'Задание отменено' });
});

export default router;
