<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{
  kind: "sdk" | "app";
  path?: string;
}>();

declare const __SDK_REPO__: string;
declare const __APP_REPO__: string;

const href = computed(() => {
  const base = (props.kind === "sdk" ? __SDK_REPO__ : __APP_REPO__).replace(
    /\/$/,
    "",
  );
  if (!props.path) return base;
  return `${base}/${props.path.replace(/^\//, "")}`;
});
</script>

<template>
  <a :href="href" rel="noreferrer"><slot /></a>
</template>
