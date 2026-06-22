<script setup lang="ts">
import JobForm from '@/components/JobForm.vue';
import JobList from '@/components/JobList.vue';
import JobDetails from '@/components/JobDetails.vue';
</script>

<template>
  <div class="app">
    <header class="app__header">
      <h1 class="app__title">URL Checker</h1>
      <span class="app__subtitle">Асинхронная проверка списка URL</span>
    </header>
    <main class="app__main">
      <JobForm />
      <div class="app__panels">
        <aside class="app__left">
          <JobList />
        </aside>
        <section class="app__right">
          <JobDetails />
        </section>
      </div>
    </main>
  </div>
</template>

<style lang="scss">
@use '@/styles/variables' as *;

*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto,
    'Helvetica Neue', Arial, sans-serif;
  background: $c-bg;
  color: $c-text;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}

button {
  font-family: inherit;
}
</style>

<style lang="scss" scoped>
@use '@/styles/variables' as *;

.app {
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  &__header {
    background: $c-header-bg;
    color: $c-white;
    padding: $sp-md $sp-xxl;
    display: flex;
    align-items: baseline;
    gap: $sp-lg;
    flex-shrink: 0;
  }

  &__title {
    font-size: 20px;
    font-weight: 700;
  }

  &__subtitle {
    font-size: 13px;
    color: $c-text-light;
  }

  &__main {
    flex: 1;
    display: flex;
    flex-direction: column;
    padding: $sp-lg $sp-xxl;
    gap: $sp-lg;
    max-width: 1600px;
    margin: 0 auto;
    width: 100%;
    overflow: hidden;
    min-height: 0;
  }

  &__panels {
    flex: 1;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: $sp-lg;
    min-height: 0;
    overflow: hidden;
  }

  &__left {
    overflow-y: auto;
    min-height: 0;
    padding-right: $sp-xs;
  }

  &__right {
    overflow-y: auto;
    min-width: 0;
    min-height: 0;
  }
}

@media (max-width: $bp-mobile) {
  .app__panels {
    grid-template-columns: 1fr;
  }

  .app__left {
    overflow-y: visible;
  }

  .app__right {
    overflow-y: visible;
  }

  .app {
    overflow: auto;
    height: auto;
    min-height: 100vh;
  }

  .app__main {
    overflow: visible;
  }
}
</style>
