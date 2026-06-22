<script setup lang="ts">
defineProps<{
  status: string;
}>();
</script>

<template>
  <span :class="['status-badge', `status-badge--${status}`]">
    {{ status }}
  </span>
</template>

<style lang="scss" scoped>
@use '@/styles/variables' as *;

.status-badge {
  display: inline-block;
  padding: 2px $sp-sm;
  border-radius: $radius-sm;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  white-space: nowrap;

  &--pending {
    background: $c-status-pending-bg;
    color: $c-status-pending-text;
  }

  &--in_progress {
    background: $c-status-in-progress-bg;
    color: $c-status-in-progress-text;
  }

  &--success,
  &--completed {
    background: $c-status-success-bg;
    color: $c-status-success-text;
  }

  &--error,
  &--failed {
    background: $c-status-error-bg;
    color: $c-status-error-text;
  }

  &--cancelled {
    background: $c-status-cancelled-bg;
    color: $c-status-cancelled-text;
  }
}
</style>
