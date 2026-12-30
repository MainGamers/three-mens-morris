<script setup lang="ts">
defineProps<{
  online?: boolean;
}>();
</script>

<template>
  <div class="pg-status" aria-live="polite">
    <div class="pg-status__track">
      <slot></slot>
    </div>
    <div v-if="$slots.trailing || (online && $slots.online)" class="pg-status__aside">
      <slot name="trailing"></slot>
      <slot v-if="online" name="online"></slot>
    </div>
  </div>
</template>
