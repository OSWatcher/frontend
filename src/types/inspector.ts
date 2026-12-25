/**
 * Inspector Types
 *
 * This module defines the core types for the unified Inspector architecture.
 * The Inspector provides a single interface for viewing OS snapshots in both
 * single mode (exploring one commit) and comparison mode (diffing two commits).
 *
 * Design Philosophy:
 * - Type-safe interfaces for all inspector modes
 * - Pure, composable type definitions
 * - LLM-readable documentation for automatic learning
 *
 * @module types/inspector
 */

import { TreeNodeType } from '@/types'

/**
 * Inspector Mode
 *
 * Determines whether the inspector is viewing a single commit
 * or comparing two commits.
 *
 * - 'single': View one commit's data (filesystem, registry, PDB)
 * - 'comparison': Compare two commits
 */
export type InspectorMode = 'single' | 'comparison'

/**
 * Commit Context
 *
 * Represents a commit being inspected. Contains both the hash
 * (used for GraphQL queries) and the name (used for display).
 *
 * @property hash - Git commit hash (e.g., "abc123...")
 * @property name - Human-readable commit name (e.g., "Ubuntu 24.04 LTS")
 */
export interface CommitContext {
  hash: string
  name: string
}

/**
 * Filesystem Entry
 *
 * Normalized representation of a filesystem entry (file or directory).
 * Used in both single and comparison modes.
 *
 * @property name - Entry name (e.g., "hosts", "systemd")
 * @property type - Entry type (TreeNodeType.Blob for files, TreeNodeType.Tree for directories)
 * @property hash - Content hash (for lookups and downloads)
 * @property size - Size in bytes (undefined for directories)
 * @property path - Full path from root (e.g., "/etc/systemd/system")
 */
export interface FilesystemEntry {
  name: string
  type: TreeNodeType
  hash: string
  size?: number
  path: string
}

/**
 * Diff Status
 *
 * Indicates how an entry changed between two commits.
 *
 * - 'NEW': Entry exists in diffee but not in base
 * - 'DELETED': Entry exists in base but not in diffee
 * - 'MODIFIED': Entry exists in both but content differs
 * - 'UNCHANGED': Entry exists in both with identical content
 */
export type DiffStatus = 'NEW' | 'DELETED' | 'MODIFIED' | 'UNCHANGED'

/**
 * Filesystem Diff Entry
 *
 * Extends FilesystemEntry with diff-specific information.
 * Used only in comparison mode.
 *
 * @property status - How this entry changed
 * @property baseHash - Hash in base commit (undefined if NEW)
 * @property diffeeHash - Hash in diffee commit (undefined if DELETED)
 * @property baseSize - Size in base commit (undefined if NEW or directory)
 * @property diffeeSize - Size in diffee commit (undefined if DELETED or directory)
 */
export interface FilesystemDiffEntry extends FilesystemEntry {
  status: DiffStatus
  baseHash?: string
  diffeeHash?: string
  baseSize?: number
  diffeeSize?: number
}

/**
 * Breadcrumb Item
 *
 * Represents a single segment in the breadcrumb navigation.
 *
 * @property label - Display text (e.g., "Home", "Filesystem", "etc")
 * @property path - Optional navigation path (undefined for non-clickable items)
 * @property icon - Optional icon name for visual enhancement
 */
export interface BreadcrumbItem {
  label: string
  path?: string
  icon?: string
}
