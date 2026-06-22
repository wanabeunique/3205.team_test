import type { Job, JobSummary, CreateJobResponse } from '@/types';

const BASE_URL = '/api';

class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
    },
    ...options,
  });

  if (!res.ok) {
    let errorMessage = `Ошибка HTTP ${res.status}`;
    try {
      const body = await res.json();
      if (body.error) errorMessage = body.error;
    } catch {
    }
    throw new ApiError(errorMessage, res.status);
  }

  return res.json();
}

export async function createJob(
  urls: string[]
): Promise<CreateJobResponse> {
  return request('/jobs', {
    method: 'POST',
    body: JSON.stringify({ urls }),
  });
}

export async function getJobs(): Promise<JobSummary[]> {
  return request('/jobs');
}

export async function getJob(id: string): Promise<Job> {
  return request(`/jobs/${id}`);
}

export async function cancelJob(id: string): Promise<void> {
  return request(`/jobs/${id}`, { method: 'DELETE' });
}
