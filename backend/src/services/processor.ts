import { JOB_STATUS, URL_STATUS, TERMINAL_STATUSES } from '../constants';
import { getJob } from '../store';

const MAX_CONCURRENT = 5;

class Semaphore {
  private permits: number;
  private waiters: Array<() => void> = [];

  constructor(count: number) {
    this.permits = count;
  }

  async acquire(): Promise<void> {
    if (this.permits > 0) {
      this.permits--;
      return;
    }
    await new Promise<void>((resolve) => {
      this.waiters.push(resolve);
    });
  }

  release(): void {
    if (this.waiters.length > 0) {
      this.waiters.shift()!();
    } else {
      this.permits++;
    }
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function randomDelay(): number {
  return Math.floor(Math.random() * 10001);
}

async function checkUrl(
  url: string
): Promise<{ httpStatus?: number; error?: string }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(url, {
      method: 'HEAD',
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        'User-Agent': 'URL-Checker/1.0',
      },
    });
    return { httpStatus: response.status };
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Неизвестная ошибка';
    return { error: message };
  } finally {
    clearTimeout(timeout);
  }
}

export async function processJob(jobId: string): Promise<void> {
  const job = getJob(jobId);
  if (!job) return;

  job.status = JOB_STATUS.IN_PROGRESS;
  job.updatedAt = new Date().toISOString();

  const semaphore = new Semaphore(MAX_CONCURRENT);
  const tasks: Promise<void>[] = [];

  for (const urlEntry of job.urls) {
    const currentJob = getJob(jobId);
    if (
      !currentJob ||
      currentJob.status !== JOB_STATUS.IN_PROGRESS
    ) {
      break;
    }

    const task = (async () => {
      await semaphore.acquire();
      try {
        const freshJob = getJob(jobId);
        if (!freshJob || freshJob.status !== JOB_STATUS.IN_PROGRESS)
          return;

        const startedAt = new Date().toISOString();
        urlEntry.status = URL_STATUS.IN_PROGRESS;
        urlEntry.startedAt = startedAt;

        const result = await checkUrl(urlEntry.url);

        await delay(randomDelay());

        const afterDelayJob = getJob(jobId);
        if (
          !afterDelayJob ||
          afterDelayJob.status !== JOB_STATUS.IN_PROGRESS
        )
          return;

        const completedAt = new Date().toISOString();
        const duration =
          new Date(completedAt).getTime() - new Date(startedAt).getTime();

        urlEntry.status = result.error
          ? URL_STATUS.ERROR
          : URL_STATUS.SUCCESS;
        urlEntry.httpStatus = result.httpStatus;
        urlEntry.error = result.error;
        urlEntry.completedAt = completedAt;
        urlEntry.duration = duration;
      } finally {
        semaphore.release();
      }
    })();

    tasks.push(task);
  }

  await Promise.all(tasks);

  const updatedJob = getJob(jobId);
  if (updatedJob && updatedJob.status === JOB_STATUS.IN_PROGRESS) {
    updatedJob.status = JOB_STATUS.COMPLETED;
    updatedJob.updatedAt = new Date().toISOString();
  }
}
