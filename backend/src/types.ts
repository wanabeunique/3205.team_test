import { JOB_STATUS, URL_STATUS } from './constants';

export type JobStatus = (typeof JOB_STATUS)[keyof typeof JOB_STATUS];

export type UrlStatus = (typeof URL_STATUS)[keyof typeof URL_STATUS];

export interface UrlResult {
  url: string;
  status: UrlStatus;
  httpStatus?: number;
  error?: string;
  startedAt?: string;
  completedAt?: string;
  duration?: number;
}

export interface CreateJobRequest {
  urls: string[];
}

export interface CreateJobResponse {
  jobId: string;
}

export interface Job {
  id: string;
  urls: UrlResult[];
  status: JobStatus;
  createdAt: string;
  updatedAt: string;
}

export interface JobSummary {
  id: string;
  createdAt: string;
  status: JobStatus;
  total: number;
  success: number;
  error: number;
}
