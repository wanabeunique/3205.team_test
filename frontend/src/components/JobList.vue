<script setup lang="ts">
import { onMounted } from 'vue';
import { useJobsStore } from '@/stores/jobs';
import StatusBadge from '@/components/StatusBadge.vue';

const store = useJobsStore();

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

onMounted(() => {
  store.fetchJobs();
});
</script>

<template>
  <div class="job-list">
    <h2 class="job-list__title">Задания ({{ store.jobs.length }})</h2>

    <div
      v-if="store.isLoadingJobs"
      class="job-list__empty"
    >
      Загрузка...
    </div>

    <div
      v-else-if="store.jobs.length === 0"
      class="job-list__empty"
    >
      Нет заданий. Создайте первое задание.
    </div>

    <div
      v-else
      class="job-list__table-wrap"
    >
      <table class="job-list__table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Дата</th>
            <th>Статус</th>
            <th class="job-list__th--num">Всего</th>
            <th class="job-list__th--num">Успешно</th>
            <th class="job-list__th--num">Ошибок</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="job in store.jobs"
            :key="job.id"
            :class="{ 'job-list__row--active': job.id === store.activeJobId }"
            @click="store.setActiveJob(job.id)"
          >
            <td class="job-list__cell--id">{{ job.id.slice(0, 8) }}…</td>
            <td class="job-list__cell--date">{{ formatDate(job.createdAt) }}</td>
            <td>
              <StatusBadge :status="job.status" />
            </td>
            <td class="job-list__cell--num">{{ job.total }}</td>
            <td class="job-list__cell--num job-list__cell--success">{{ job.success }}</td>
            <td class="job-list__cell--num job-list__cell--error">{{ job.error }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use '@/styles/variables' as *;

.job-list {
  background: $c-white;
  border: 1px solid $c-border;
  border-radius: $radius-lg;
  padding: $sp-xl;
  overflow: hidden;

  &__title {
    margin: 0 0 $sp-lg;
    font-size: 16px;
    font-weight: 600;
    color: $c-text;
  }

  &__empty {
    color: $c-text-muted;
    font-size: 14px;
    padding: $sp-lg 0;
    text-align: center;
  }

  &__table-wrap {
    overflow-x: auto;
  }

  &__table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;

    th {
      text-align: left;
      padding: $sp-sm $sp-md;
      color: $c-text-muted;
      font-weight: 600;
      border-bottom: 2px solid $c-border;
      white-space: nowrap;
    }

    td {
      padding: $sp-sm $sp-md;
      border-bottom: 1px solid $c-border-row;
    }

    tbody tr {
      cursor: pointer;
      transition: background $transition-fast;

      &:hover {
        background: $c-row-hover;
      }
    }
  }

  &__th--num {
    text-align: center;
  }

  &__row--active {
    background: $c-primary-light;
    box-shadow: inset 3px 0 0 $c-primary;
  }

  &__cell--id {
    font-family: monospace;
    color: $c-text-muted;
  }

  &__cell--date {
    white-space: nowrap;
    color: $c-text-muted;
  }

  &__cell--num {
    text-align: center;
  }

  &__cell--success {
    color: $c-success-text;
  }

  &__cell--error {
    color: $c-danger;
  }
}
</style>
