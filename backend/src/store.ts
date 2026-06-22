import { JOB_STATUS, URL_STATUS, ACTIVE_STATUSES } from './constants';
import { Job, JobSummary, JobStatus, UrlStatus } from './types';

const jobs = new Map<string, Job>();

export function addJob(job: Job): void {
  jobs.set(job.id, job);
}

export function getJob(id: string): Job | undefined {
  return jobs.get(id);
}

export function getJobs(): Job[] {
  return Array.from(jobs.values());
}

export function updateJobStatus(id: string, status: JobStatus): void {
  const job = jobs.get(id);
  if (job) {
    job.status = status;
    job.updatedAt = new Date().toISOString();
  }
}

export function cancelJob(id: string): boolean {
  const job = jobs.get(id);
  if (!job || !ACTIVE_STATUSES.includes(job.status)) {
    return false;
  }

  job.status = JOB_STATUS.CANCELLED as JobStatus;
  job.updatedAt = new Date().toISOString();

  for (const url of job.urls) {
    if (
      url.status === URL_STATUS.PENDING ||
      url.status === URL_STATUS.IN_PROGRESS
    ) {
      url.status = URL_STATUS.CANCELLED as UrlStatus;
      url.completedAt = new Date().toISOString();
    }
  }

  return true;
}

export function toSummary(job: Job): JobSummary {
  let success = 0;
  let error = 0;

  for (const url of job.urls) {
    if (url.status === URL_STATUS.SUCCESS) success++;
    if (url.status === URL_STATUS.ERROR) error++;
  }

  return {
    id: job.id,
    createdAt: job.createdAt,
    status: job.status,
    total: job.urls.length,
    success,
    error,
  };
}
