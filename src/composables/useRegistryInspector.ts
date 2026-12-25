/**
 * Registry Inspector Composable
 *
 * Reactive state management and data fetching for the unified Registry Inspector.
 * Handles both single mode (viewing one commit) and comparison mode (diffing two commits).
 */

import { ref, computed, watch, onScopeDispose } from 'vue'
import gqlClient from '@/graphql-client'
import { DIFF_NODES, LIST_ENTRIES_FOR_KEY, LISTING_PAGE_SIZE, TRAVERSE_PATH } from '@/queries'
import type { InspectorMode, InspectorLayout, CommitContext } from '@/types/inspector'
import type { RegistryEntry, RegistryDiffEntry, RegistryHive } from '@/types/registry'
import { DiffStatus, type ListEntriesForKeyQuery } from '@/graphql-types'
import type { ApolloQueryResult } from '@apollo/client/core'
import {
  parseRegistryEntries,
  parseRegistryDiffEntries,
  generateRegistryBreadcrumbs,
  sortRegistryEntries,
  matchesHive
} from '@/utils/registry'
import { GetSystemHives } from '@/windows/registry'

export function useRegistryInspector(
  mode: InspectorMode,
  layout: InspectorLayout,
  commit?: CommitContext,
  baseCommit?: CommitContext,
  diffeeCommit?: CommitContext,
  targetHive = '',
  targetPath = '/',
  highlightKey = ''
) {
  const currentPath = ref<string>(targetPath)
  const rawEntries = ref<any[]>([])
  const isLoading = ref<boolean>(false)
  const error = ref<Error | null>(null)
  const highlightedKey = ref<string>(highlightKey)
  const pendingNavigation = ref<{ hiveName: string; path: string; highlight: string } | null>(
    targetHive ? { hiveName: targetHive, path: targetPath, highlight: highlightKey } : null
  )

  // Available hives
  const availableHives = ref<RegistryHive[]>([])
  const selectedHive = ref<RegistryHive | null>(null)
  const isLoadingHives = ref<boolean>(false)

  // Diff status filter
  const statusFilter = ref<DiffStatus[]>([])
  let filterDebounceTimer: ReturnType<typeof setTimeout> | null = null

  // Only the latest navigation may update the view; older responses are dropped
  let latestRequest = 0
  let requestedPath = targetPath

  /**
   * Parsed and sorted entries
   */
  const entries = computed<RegistryEntry[] | RegistryDiffEntry[]>(() => {
    if (mode === 'single') {
      const parsed = parseRegistryEntries(rawEntries.value, currentPath.value)
      return sortRegistryEntries(parsed)
    } else {
      const parsed = parseRegistryDiffEntries(rawEntries.value, currentPath.value)
      return sortRegistryEntries(parsed)
    }
  })

  /**
   * Breadcrumbs for navigation
   */
  const breadcrumbs = computed(() => {
    if (!selectedHive.value) return []
    return generateRegistryBreadcrumbs(selectedHive.value.mountPath, currentPath.value)
  })

  /**
   * Fetch available registry hives
   */
  async function fetchAvailableHives(): Promise<void> {
    isLoadingHives.value = true
    error.value = null

    try {
      if (mode === 'single') {
        if (!commit) {
          throw new Error('Commit is required for single mode')
        }
        const hives = await GetSystemHives(commit.hash)
        availableHives.value = hives
          .filter((hive) => hive.winreg_hash)
          .map((hive) => ({
            mountPath: hive.mount_path,
            hash: hive.winreg_hash!
          }))
      } else {
        if (!baseCommit || !diffeeCommit) {
          throw new Error('Base and diffee commits are required for comparison mode')
        }
        // For comparison mode, only hives present in both commits can be compared
        const baseHives = await GetSystemHives(baseCommit.hash)
        const diffeeHives = await GetSystemHives(diffeeCommit.hash)

        const diffeeHashes = new Map(diffeeHives.map((h) => [h.mount_path, h.winreg_hash]))
        availableHives.value = baseHives
          .filter((hive) => hive.winreg_hash && diffeeHashes.get(hive.mount_path))
          .map((hive) => ({
            mountPath: hive.mount_path,
            hash: hive.winreg_hash!,
            diffeeHash: diffeeHashes.get(hive.mount_path)!
          }))
      }

      // Select a useful default hive (prefer SOFTWARE > SYSTEM > first available)
      if (availableHives.value.length > 0) {
        // Check if we have a pending navigation (deep-link from search)
        if (pendingNavigation.value) {
          const targetHiveName = pendingNavigation.value.hiveName
          const matchingHive = availableHives.value.find((h) =>
            matchesHive(h.mountPath, targetHiveName)
          )

          if (matchingHive) {
            selectedHive.value = matchingHive
          } else {
            // Fallback to default if target hive not found
            const softwareHive = availableHives.value.find((h) =>
              h.mountPath.toUpperCase().includes('SOFTWARE')
            )
            const systemHive = availableHives.value.find((h) =>
              h.mountPath.toUpperCase().includes('SYSTEM')
            )
            selectedHive.value = softwareHive || systemHive || availableHives.value[0]
          }
        } else {
          const softwareHive = availableHives.value.find((h) =>
            h.mountPath.toUpperCase().includes('SOFTWARE')
          )
          const systemHive = availableHives.value.find((h) =>
            h.mountPath.toUpperCase().includes('SYSTEM')
          )
          selectedHive.value = softwareHive || systemHive || availableHives.value[0]
        }
      }
    } catch (err) {
      console.error('Error fetching registry hives:', err)
      error.value = err instanceof Error ? err : new Error(String(err))
      availableHives.value = []
    } finally {
      isLoadingHives.value = false
    }
  }

  /**
   * Fetch registry entries for single mode
   */
  async function fetchEntriesForSingleMode(regKeyHash: string, path: string): Promise<any[]> {
    try {
      const request = latestRequest
      // First, traverse to the target path to get the actual hash
      let targetHash = regKeyHash
      if (path !== '/') {
        const traverseResponse = await gqlClient.query({
          query: TRAVERSE_PATH,
          variables: {
            parent_label: 'WinRegKey',
            tree_hash: regKeyHash,
            path: path
          }
        })
        targetHash = traverseResponse.data?.traversePath
        if (!targetHash) {
          return []
        }
      }

      // Now list entries at this path
      const entries: any[] = []
      let keysAfter: string | null = null
      let valuesAfter: string | null = null
      let hasMore = true
      // Stops early when another navigation started, its result is dropped anyway
      while (hasMore && request === latestRequest) {
        const response: ApolloQueryResult<ListEntriesForKeyQuery> = await gqlClient.query({
          query: LIST_ENTRIES_FOR_KEY,
          variables: {
            where: { hash: targetHash },
            first: LISTING_PAGE_SIZE,
            keysAfter,
            valuesAfter
          }
        })
        const keys = response.data?.winRegKeys?.[0]?.child_keysConnection
        const values = response.data?.winRegKeys?.[0]?.child_valuesConnection

        for (const edge of keys?.edges ?? []) {
          entries.push({
            name: edge.properties?.name,
            type: 'WinRegKey',
            hash: edge.node?.hash
          })
        }

        for (const edge of values?.edges ?? []) {
          entries.push({
            name: edge.properties?.name,
            type: 'WinRegValue',
            value: edge.node?.value,
            value_type: edge.node?.type,
            hash: edge.node?.hash
          })
        }

        // A finished list keeps its last cursor, so its next page is empty
        keysAfter = keys?.pageInfo?.endCursor ?? keysAfter
        valuesAfter = values?.pageInfo?.endCursor ?? valuesAfter
        hasMore = Boolean(keys?.pageInfo?.hasNextPage || values?.pageInfo?.hasNextPage)
      }

      return entries
    } catch (err) {
      console.error('Error fetching registry entries:', err)
      throw err
    }
  }

  /**
   * Fetch registry entries for comparison mode
   */
  async function fetchEntriesForComparisonMode(
    baseRegKeyHash: string,
    diffeeRegKeyHash: string,
    path: string
  ): Promise<any[]> {
    try {
      // No limit: a truncated key would hide changes from the table, filter and export
      const options: { status_filter?: DiffStatus[] } = {}
      if (statusFilter.value.length > 0) {
        options.status_filter = statusFilter.value
      }

      const response = await gqlClient.query({
        query: DIFF_NODES,
        variables: {
          parentLabel: 'WinRegKey',
          baseNodeHash: baseRegKeyHash,
          diffeeNodeHash: diffeeRegKeyHash,
          atPath: path,
          maxDepth: 1,
          filter: ['WinRegValue'],
          options
        }
      })
      const diffResult = response.data?.diffNodesAt
      if (!diffResult) {
        return []
      }
      return (
        diffResult.items?.map((item: any) => ({
          name: item.path.split('/').pop(),
          type: item.type,
          status: item.status,
          old_props: item.old_props?.properties || null,
          new_props: item.new_props?.properties || null
        })) || []
      )
    } catch (err) {
      console.error('Error fetching diff entries:', err)
      throw err
    }
  }

  /**
   * Navigate to a new registry path
   */
  async function navigateToPath(path: string, keyToHighlight = ''): Promise<void> {
    if (!selectedHive.value) {
      error.value = new Error('No hive selected')
      return
    }

    const request = ++latestRequest
    requestedPath = path
    isLoading.value = true
    error.value = null

    try {
      if (mode === 'single') {
        const entries = await fetchEntriesForSingleMode(selectedHive.value.hash, path)
        if (request !== latestRequest) return
        rawEntries.value = entries
        currentPath.value = path
      } else {
        const entries = await fetchEntriesForComparisonMode(
          selectedHive.value.hash,
          (selectedHive.value as any).diffeeHash,
          path
        )
        if (request !== latestRequest) return
        rawEntries.value = entries
        currentPath.value = path
      }

      // Set the highlighted key
      highlightedKey.value = keyToHighlight
    } catch (err) {
      if (request !== latestRequest) return
      error.value = err instanceof Error ? err : new Error(String(err))
      rawEntries.value = []
    } finally {
      if (request === latestRequest) isLoading.value = false
    }
  }

  /**
   * Change selected hive
   */
  async function selectHive(hive: RegistryHive): Promise<void> {
    selectedHive.value = hive
    currentPath.value = '/'
    await navigateToPath('/')
  }

  /**
   * Refresh current view
   */
  async function refresh(): Promise<void> {
    await navigateToPath(currentPath.value)
  }

  /**
   * Set status filter with debounce
   */
  function setStatusFilter(statuses: DiffStatus[]): void {
    statusFilter.value = statuses

    // Cancel pending debounce
    if (filterDebounceTimer) {
      clearTimeout(filterDebounceTimer)
    }

    // Debounce the refetch
    filterDebounceTimer = setTimeout(() => {
      navigateToPath(requestedPath)
    }, 1000)
  }

  /**
   * Watch for changes and initialize
   */
  watch(
    () => [mode, commit, baseCommit, diffeeCommit],
    async () => {
      await fetchAvailableHives()
      if (selectedHive.value) {
        // Execute pending navigation if present (deep-link from search)
        if (pendingNavigation.value) {
          await navigateToPath(pendingNavigation.value.path, pendingNavigation.value.highlight)
          pendingNavigation.value = null
        } else {
          await navigateToPath('/')
        }
      }
    },
    { immediate: true }
  )

  // Leaving the inspector stops paging too
  onScopeDispose(() => latestRequest++, true)

  return {
    currentPath,
    entries,
    breadcrumbs,
    isLoading,
    isLoadingHives,
    error,
    availableHives,
    selectedHive,
    navigateToPath,
    selectHive,
    refresh,
    statusFilter,
    setStatusFilter,
    highlightedKey
  }
}
