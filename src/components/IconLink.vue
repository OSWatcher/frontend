<script setup lang="ts">
import type { Component } from 'vue'
import { NIcon } from 'naive-ui'
import { RouterLink, type RouteLocationRaw } from 'vue-router'

/** For the rows of a list: the row does not get the click. */
defineProps<{ icon: Component; title: string; to: RouteLocationRaw }>()
</script>

<template>
  <RouterLink :to="to" class="icon-link" :title="title" :aria-label="title" @click.stop>
    <NIcon :component="icon" />
  </RouterLink>
</template>

<style scoped>
.icon-link {
  display: inline-flex;
  flex: none;
  padding: 5px;
  border-radius: 3px;
  font-size: 16px;
  color: inherit;
}

.icon-link:hover {
  background: rgb(0 0 0 / 8%);
}
</style>
