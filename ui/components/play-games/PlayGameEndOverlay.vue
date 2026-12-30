<script setup lang="ts">
defineProps<{
  titleId: string;
  title: string;
  subtitle?: string;
  titleClass?: string;
}>();
</script>

<template>
  <div class="pg-end-overlay" role="dialog" aria-modal="true" :aria-labelledby="titleId">
    <div class="pg-end-card">
      <p :id="titleId" class="pg-end-title" :class="titleClass">
        {{ title }}
      </p>
      <p v-if="subtitle" class="pg-end-subtitle">
        {{ subtitle }}
      </p>
      <slot />
    </div>
  </div>
</template>
