<script setup lang="ts">
import { ref } from 'vue';
import { useJobsStore } from '@/stores/jobs';

const store = useJobsStore();
const urlsText = ref('');
const validationError = ref('');

async function handleSubmit() {
  validationError.value = '';

  const urls = urlsText.value
    .split('\n')
    .map((u) => u.trim())
    .filter((u) => u.length > 0);

  if (urls.length === 0) {
    validationError.value = 'Введите хотя бы один URL';
    return;
  }

  try {
    await store.createJob(urls);
    urlsText.value = '';
  } catch {
    // ошибка уже в store.error
  }
}
</script>

<template>
  <div class="job-form">
    <div class="job-form__body">
      <textarea
        v-model="urlsText"
        class="job-form__textarea"
        placeholder="https://example.com&#10;https://google.com&#10;https://github.com"
        rows="2"
        :disabled="store.isCreating"
        @keydown.ctrl.enter="handleSubmit"
        @keydown.meta.enter="handleSubmit"
      />
      <button
        class="job-form__submit"
        :class="{ 'job-form__submit--disabled': store.isCreating || !urlsText.trim() }"
        :disabled="store.isCreating || !urlsText.trim()"
        @click="handleSubmit"
      >
        {{ store.isCreating ? 'Создание…' : 'Запустить проверку' }}
      </button>
    </div>
    <div
      v-if="validationError"
      class="job-form__error"
    >
      {{ validationError }}
    </div>
    <div
      v-else-if="store.error"
      class="job-form__error"
    >
      {{ store.error }}
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use '@/styles/variables' as *;

.job-form {
  background: $c-white;
  border: 1px solid $c-border;
  border-radius: $radius-lg;
  padding: $sp-md $sp-lg;
  flex-shrink: 0;

  &__body {
    display: flex;
    gap: $sp-md;
    align-items: stretch;
  }

  &__textarea {
    flex: 1;
    min-height: 120px;
    padding: $sp-sm $sp-md;
    border: 1px solid $c-border-input;
    border-radius: $radius-md;
    font-size: 13px;
    font-family: monospace;
    resize: none;
    box-sizing: border-box;
    transition: border-color $transition-normal;
    line-height: 1.4;

    &:focus {
      outline: none;
      border-color: $c-primary;
      box-shadow: 0 0 0 3px $c-primary-ring;
    }

    &:disabled {
      background: $c-row-hover;
      color: $c-text-light;
    }
  }

  &__submit {
    white-space: nowrap;
    height: 60px;
    padding: 10px 20px;
    border: none;
    border-radius: $radius-md;
    font-size: 14px;
    font-weight: 500;
    cursor: pointer;
    background: $c-primary;
    color: $c-white;
    transition: background $transition-normal, opacity $transition-normal;

    &:hover:not(:disabled) {
      background: $c-primary-hover;
    }

    &--disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  }

  &__error {
    color: $c-danger;
    font-size: 12px;
    margin-top: 6px;
  }
}
</style>
