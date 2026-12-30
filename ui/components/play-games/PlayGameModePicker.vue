<script setup lang="ts">
export interface PlayGameModeOption {
  value: string;
  label: string;
}

const props = defineProps<{
  label: string;
  options: PlayGameModeOption[];
  modelValue: string;
  disabled?: boolean;
  hint?: string;
}>();

const emit = defineEmits<{
  "update:modelValue": [value: string];
}>();

function select(value: string) {
  if (props.disabled || value === props.modelValue) {
    return;
  }
  emit("update:modelValue", value);
}
</script>

<template>
  <div class="pg-mode-picker">
    <p class="pg-mode-picker__label">{{ label }}</p>
    <div class="pg-mode-picker__chips" role="group" :aria-label="label">
      <button v-for="option in options" :key="option.value" type="button" class="pg-mode-picker__chip"
        :class="{ 'is-active': option.value === modelValue }" :disabled="disabled"
        :aria-pressed="option.value === modelValue ? 'true' : 'false'" @click="select(option.value)">
        {{ option.label }}
      </button>
    </div>
    <p v-if="hint" class="pg-mode-picker__hint">{{ hint }}</p>
  </div>
</template>
