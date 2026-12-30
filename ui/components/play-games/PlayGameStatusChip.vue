<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: "default" | "accent" | "muted" | "black" | "white";
  }>(),
  { variant: "default" },
);
</script>

<template>
  <span
    class="pg-chip"
    :class="{
      'pg-chip--accent': variant === 'accent',
      'pg-chip--muted': variant === 'muted',
      'pg-chip--black': variant === 'black',
      'pg-chip--white': variant === 'white',
    }"
  >
    <slot />
  </span>
</template>
