<script setup lang="ts">
import { useJobsStore } from '@/stores/jobs';
import StatusBadge from '@/components/StatusBadge.vue';
import UrlTable from '@/components/UrlTable.vue';

const store = useJobsStore();
</script>

<template>
  <div class="job-details">
    <div
      v-if="!store.activeJobId"
      class="job-details__placeholder"
    >
      <p>Выберите задание из списка или создайте новое</p>
    </div>

    <div
      v-else-if="store.isLoadingDetails && !store.activeJob"
      class="job-details__placeholder"
    >
      <p>Загрузка...</p>
    </div>

    <template v-else-if="store.activeJob">
      <div class="job-details__header">
        <div class="job-details__header-left">
          <h2 class="job-details__title">Задание {{ store.activeJobId!.slice(0, 8) }}…</h2>
          <StatusBadge :status="store.activeJob.status" />
        </div>
        <button
          v-if="!store.isTerminal"
          class="job-details__cancel"
          @click="store.cancelActiveJob()"
        >
          Отменить задание
        </button>
      </div>

      <div class="job-details__progress">
        <div class="job-details__progress-info">
          <span>
            Прогресс: <strong>{{ store.processedCount }}</strong> из
            <strong>{{ store.activeJob.urls.length }}</strong>
          </span>
          <span
            v-if="!store.isTerminal"
            class="job-details__polling"
          >
            ● обновление
          </span>
        </div>
        <progress
          class="job-details__progress-bar"
          :value="store.processedCount"
          :max="store.activeJob.urls.length"
        />
      </div>

      <UrlTable :urls="store.activeJob.urls" />
    </template>

    <div
      v-if="store.error"
      class="job-details__error"
    >
      {{ store.error }}
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use '@/styles/variables' as *;

.job-details {
  background: $c-white;
  border: 1px solid $c-border;
  border-radius: $radius-lg;
  padding: $sp-lg $sp-xl;
  min-height: 300px;

  &__placeholder {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 200px;
    color: $c-text-light;
    font-size: 15px;
  }

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: $sp-lg;
  }

  &__header-left {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  &__title {
    margin: 0;
    font-size: 15px;
    font-weight: 600;
    color: $c-text;
  }

  &__cancel {
    background: $c-danger;
    color: $c-white;
    border: none;
    padding: $sp-sm $sp-lg;
    border-radius: $radius-md;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: background $transition-normal;

    &:hover {
      background: $c-danger-hover;
    }
  }

  &__progress {
    margin-bottom: $sp-xl;
  }

  &__progress-info {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 14px;
    color: #475569;
    margin-bottom: $sp-sm;
  }

  &__progress-bar {
    width: 100%;
    height: 10px;
    border-radius: 5px;
    overflow: hidden;

    &::-webkit-progress-bar {
      background: $c-progress-bg;
      border-radius: 5px;
    }

    &::-webkit-progress-value {
      background: $c-progress-fill;
      border-radius: 5px;
      transition: width $transition-slow ease;
    }

    &::-moz-progress-bar {
      background: $c-progress-fill;
      border-radius: 5px;
    }
  }

  &__polling {
    font-size: 12px;
    color: $c-primary;
    animation: job-details-pulse 1.5s ease-in-out infinite;
  }

  &__error {
    margin-top: $sp-md;
    padding: 10px $sp-md;
    background: $c-danger-bg;
    border: 1px solid $c-danger-border;
    border-radius: $radius-md;
    color: $c-danger;
    font-size: 13px;
  }
}

@keyframes job-details-pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.3;
  }
}
</style>
