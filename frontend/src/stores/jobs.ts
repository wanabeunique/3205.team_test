import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import * as api from '@/api/client';
import type { Job, JobSummary } from '@/types';
import { TERMINAL_STATUSES } from '@/constants';
import { URL_STATUS } from '@/constants';

export const useJobsStore = defineStore('jobs', () => {
  const jobs = ref<JobSummary[]>([]);
  const activeJobId = ref<string | null>(null);
  const activeJob = ref<Job | null>(null);
  const isLoadingJobs = ref(false);
  const isLoadingDetails = ref(false);
  const isCreating = ref(false);
  const error = ref<string | null>(null);

  let pollingTimer: ReturnType<typeof setInterval> | null = null;

  const isTerminal = computed(() => {
    if (!activeJob.value) return true;
    return TERMINAL_STATUSES.includes(activeJob.value.status);
  });

  const processedCount = computed(() => {
    if (!activeJob.value) return 0;
    return activeJob.value.urls.filter(
      (u) =>
        u.status !== URL_STATUS.PENDING &&
        u.status !== URL_STATUS.IN_PROGRESS
    ).length;
  });

  async function fetchJobs() {
    isLoadingJobs.value = true;
    error.value = null;
    try {
      jobs.value = await api.getJobs();
    } catch (e: unknown) {
      error.value = e instanceof Error ? e.message : 'Ошибка загрузки';
    } finally {
      isLoadingJobs.value = false;
    }
  }

  async function createJob(urls: string[]) {
    isCreating.value = true;
    error.value = null;
    try {
      const { jobId } = await api.createJob(urls);
      await fetchJobs();
      setActiveJob(jobId);
      return jobId;
    } catch (e: unknown) {
      error.value = e instanceof Error ? e.message : 'Ошибка создания';
      throw e;
    } finally {
      isCreating.value = false;
    }
  }

  async function fetchJobDetails(requestedId?: string) {
    const id = requestedId || activeJobId.value;
    if (!id) return;

    isLoadingDetails.value = true;
    try {
      const job = await api.getJob(id);
      if (activeJobId.value === id) {
        activeJob.value = job;
        if (TERMINAL_STATUSES.includes(job.status)) {
          stopPolling();
          fetchJobs();
        }
        isLoadingDetails.value = false;
      }
    } catch (e: unknown) {
      if (activeJobId.value === id) {
        error.value = e instanceof Error ? e.message : 'Ошибка загрузки';
        isLoadingDetails.value = false;
      }
    }
  }

  async function cancelActiveJob() {
    if (!activeJobId.value) return;
    error.value = null;
    try {
      await api.cancelJob(activeJobId.value);
      await fetchJobDetails();
      await fetchJobs();
    } catch (e: unknown) {
      error.value = e instanceof Error ? e.message : 'Ошибка отмены';
    }
  }

  function setActiveJob(id: string) {
    stopPolling();
    activeJobId.value = id;
    activeJob.value = null;
    error.value = null;
    fetchJobDetails(id);
    startPolling();
  }

  function startPolling() {
    stopPolling();
    pollingTimer = setInterval(() => {
      fetchJobDetails();
    }, 2000);
  }

  function stopPolling() {
    if (pollingTimer) {
      clearInterval(pollingTimer);
      pollingTimer = null;
    }
  }

  return {
    jobs,
    activeJobId,
    activeJob,
    isLoadingJobs,
    isLoadingDetails,
    isCreating,
    error,
    isTerminal,
    processedCount,
    fetchJobs,
    createJob,
    fetchJobDetails,
    cancelActiveJob,
    setActiveJob,
    startPolling,
    stopPolling,
  };
});
