<script setup lang="ts">
import { onUnmounted } from 'vue'
import {
  NButton,
  NConfigProvider,
  NGradientText,
  NIcon,
  NLayout,
  NLayoutContent,
  NLayoutFooter,
  NLayoutHeader
} from 'naive-ui'
import { SearchOutline } from '@vicons/ionicons5'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import SearchModal from '@/components/SearchModal.vue'
import { useAsync } from '@/composables/useAsync'
import { FetchCommitDocument } from '@/graphql-types'
import { query } from '@/resources/api'

const route = useRoute()
const router = useRouter()

// The inspector of one commit only searches in it
const { data: commitName } = useAsync(
  () => (route.params.commitHash as string | undefined) ?? null,
  async (hash) => (await query(FetchCommitDocument, { hash })).commits[0]?.name ?? hash.slice(0, 7)
)

const openSearch = () => router.push({ query: { ...route.query, search: '' } })

function onKeydown(event: KeyboardEvent) {
  if (!(event.ctrlKey || event.metaKey) || event.key !== 'k') return
  event.preventDefault()
  if (!('search' in route.query)) openSearch()
}
window.addEventListener('keydown', onKeydown)
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <NConfigProvider>
    <NLayout class="app-layout">
      <!-- Header -->
      <NLayoutHeader bordered class="app-header">
        <div class="header-content">
          <div class="header-left">
            <RouterLink to="/" class="brand-title"> OSWatcher </RouterLink>
          </div>

          <div class="header-right">
            <!-- Search Button -->
            <NButton secondary @click="openSearch" class="search-trigger">
              <template #icon>
                <NIcon>
                  <SearchOutline />
                </NIcon>
              </template>
              {{ commitName ? `Search in ${commitName}` : 'Search' }}
              <kbd class="kbd">⌘K</kbd>
            </NButton>
          </div>
        </div>
      </NLayoutHeader>

      <!-- Main Content -->
      <NLayoutContent class="app-content">
        <RouterView />
      </NLayoutContent>

      <!-- Footer -->
      <NLayoutFooter bordered class="app-footer">
        <div class="footer-content-simple">
          <div>
            <NGradientText type="info" :size="18"> OSWatcher </NGradientText>
            <p class="footer-tagline">Operating System Analysis & Tracking</p>
          </div>
          <div class="footer-copyright-simple">
            <p>© 2024 OSWatcher</p>
          </div>
        </div>
      </NLayoutFooter>

      <SearchModal :commit-name="commitName" />
    </NLayout>
  </NConfigProvider>
</template>

<style>
/* Global styles */
body {
  margin: 0;
  padding: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell,
    sans-serif;
  background: #f9fafb;
}

#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
</style>

<style scoped>
.app-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* ============================================================================
   HEADER
   ============================================================================ */
.app-header {
  background: #1f2937;
  border-bottom: 1px solid #374151;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  padding: 0;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-sizing: border-box;
  max-width: 1400px;
  margin: 0 auto;
  padding: 16px 24px;
  width: 100%;
}

.header-left {
  display: flex;
  align-items: center;
}

.brand-title {
  font-size: 20px;
  font-weight: 700;
  color: #ffffff;
  text-decoration: none;
  letter-spacing: -0.5px;
  transition: color 0.2s;
}

.brand-title:hover {
  color: #60a5fa;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.search-trigger {
  min-width: 200px;
  max-width: 400px;
  justify-content: space-between;
  border: 1px solid #6b7280;
  background: #ffffff;
  color: #374151;
}

.search-trigger:hover {
  background: #f9fafb;
  border-color: #9ca3af;
}

.kbd {
  display: inline-block;
  padding: 2px 6px;
  font-size: 11px;
  line-height: 1;
  background: #1f2937;
  border: 1px solid #4b5563;
  border-radius: 4px;
  font-family: 'SF Mono', Monaco, 'Courier New', monospace;
  margin-left: 8px;
  color: #9ca3af;
}

/* ============================================================================
   CONTENT
   ============================================================================ */
.app-content {
  flex: 1;
  background: #f9fafb;
  min-height: calc(100vh - 180px);
}

/* ============================================================================
   FOOTER
   ============================================================================ */
.app-footer {
  background: #2d3748;
  color: #e2e8f0;
  padding: 40px 24px 24px;
  margin-top: auto;
}

.footer-content-simple {
  max-width: 1400px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.footer-tagline {
  font-size: 13px;
  color: #a0aec0;
  margin: 8px 0 0 0;
}

.footer-copyright-simple p {
  margin: 0;
  font-size: 14px;
  color: #e2e8f0;
}

/* ============================================================================
   RESPONSIVE
   ============================================================================ */
@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    gap: 16px;
  }

  .search-trigger {
    min-width: 150px;
  }

  .footer-content-simple {
    flex-direction: column;
    gap: 16px;
    text-align: center;
  }
}
</style>
