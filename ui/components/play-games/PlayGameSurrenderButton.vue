<script setup lang="ts">
defineProps<{
  label: string;
}>();

const emit = defineEmits<{
  click: [];
}>();
</script>

<template>
  <div class="flex justify-center pt-0.5">
    <button type="button" class="pg-surrender-btn" @click="emit('click')">
      {{ label }}
    </button>
  </div>
</template>
