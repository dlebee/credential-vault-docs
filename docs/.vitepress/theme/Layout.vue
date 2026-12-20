<script setup lang="ts">
import DefaultTheme from "vitepress/theme";
import { onMounted } from "vue";

const { Layout } = DefaultTheme;

onMounted(() => {
  const root = document.documentElement;
  const sync = () => {
    root.dataset.theme = root.classList.contains("dark") ? "dark" : "light";
  };
  sync();
  new MutationObserver(sync).observe(root, {
    attributes: true,
    attributeFilter: ["class"],
  });
});
</script>

<template>
  <Layout />
</template>
