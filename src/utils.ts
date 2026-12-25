import gqlClient from '@/graphql-client'
import { GetFsRootDocument } from '@/graphql-types'
import type { GetFsRootQuery, GetFsRootQueryVariables } from '@/graphql-types'

export async function fetchFsRootHash(commitHash: string): Promise<string> {
  const response = await gqlClient.query<GetFsRootQuery, GetFsRootQueryVariables>({
    query: GetFsRootDocument,
    variables: { where: { hash: commitHash } }
  })
  const fs_hash = response.data?.commits?.[0]?.filesystemConnection?.edges?.[0]?.node?.hash ?? null
  if (fs_hash == null) {
    throw new Error('Failed to fetch filesystem root hash')
  }
  return fs_hash
}
