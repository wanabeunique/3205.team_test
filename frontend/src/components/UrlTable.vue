<script setup lang="ts">
import type { UrlResult } from '@/types';
import StatusBadge from '@/components/StatusBadge.vue';

defineProps<{
  urls: UrlResult[];
}>();

function formatDuration(ms?: number): string {
  if (ms == null) return '-';
  return `${ms}ms`;
}

function truncateUrl(url: string, maxLen = 50): string {
  if (url.length <= maxLen) return url;
  return url.slice(0, maxLen - 3) + '…';
}
</script>

<template>
  <div class="url-table">
    <table class="url-table__table">
      <thead>
        <tr>
          <th>URL</th>
          <th>Статус</th>
          <th>HTTP</th>
          <th>Ошибка</th>
          <th>Длительность</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="(url, index) in urls"
          :key="index"
          :class="`url-table__row--${url.status}`"
        >
          <td
            class="url-table__cell--url"
            :title="url.url"
          >
            {{ truncateUrl(url.url) }}
          </td>
          <td>
            <StatusBadge :status="url.status" />
          </td>
          <td class="url-table__cell--num">
            {{ url.httpStatus ?? '-' }}
          </td>
          <td class="url-table__cell--error">
            {{ url.error || '-' }}
          </td>
          <td class="url-table__cell--num url-table__cell--duration">
            {{ formatDuration(url.duration) }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style lang="scss" scoped>
@use '@/styles/variables' as *;

.url-table {
  overflow-x: auto;

  &__table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;

    th {
      text-align: left;
      padding: $sp-sm 10px;
      color: $c-text-muted;
      font-weight: 600;
      border-bottom: 2px solid $c-border;
      white-space: nowrap;
    }

    td {
      padding: $sp-sm 10px;
      border-bottom: 1px solid $c-border-row;
    }
  }

  &__cell--url {
    font-family: monospace;
    font-size: 12px;
    max-width: 300px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    color: $c-text-mono;
  }

  &__cell--num {
    text-align: center;
    white-space: nowrap;
  }

  &__cell--error {
    font-size: 12px;
    color: $c-danger;
    max-width: 200px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__cell--duration {
    font-family: monospace;
    color: $c-text-muted;
  }

  &__row--in_progress {
    background: #f0f9ff;
  }

  &__row--error {
    background: #fff5f5;
  }

  &__row--cancelled {
    background: #fffef5;
    opacity: 0.7;
  }
}
</style>
