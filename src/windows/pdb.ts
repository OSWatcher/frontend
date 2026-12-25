/**
 * PDB / Debug Info Resolution Utilities
 *
 * Functions to discover blobs with symbols/structs and resolve
 * their blob hashes for symbol/struct exploration.
 * Supports any OS (Windows PDB, Linux DWARF, etc.)
 */

import gqlClient from '@/graphql-client'
import { GET_BLOBS_WITH_SYMBOLS } from '@/queries'
import type { SymbolBlob, PDBContext } from '@/types/pdb'

/**
 * Fetch all blobs that have symbols or structs for a given commit
 * @param commitHash - Commit hash to query
 * @returns Array of SymbolBlob objects
 */
export async function fetchBlobsWithSymbols(commitHash: string): Promise<SymbolBlob[]> {
  const response = await gqlClient.query({
    query: GET_BLOBS_WITH_SYMBOLS,
    variables: { commitHash }
  })

  const blobs = response.data?.getBlobsWithSymbols || []
  return blobs.map((b: { blob_hash: string; blob_path: string }) => ({
    blobHash: b.blob_hash,
    blobPath: b.blob_path,
    displayName: b.blob_path.split('/').pop() || b.blob_path
  }))
}

/**
 * Build a PDBContext from a selected SymbolBlob
 */
export function buildPDBContext(blob: SymbolBlob): PDBContext {
  return {
    blobHash: blob.blobHash,
    blobName: blob.displayName,
    blobPath: blob.blobPath
  }
}
