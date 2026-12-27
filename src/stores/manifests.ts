import { defineStore } from 'pinia'
import { shallowRef } from 'vue'
import gqlClient from '@/graphql-client'
import { ManifestsDocument } from '@/graphql-types'
import { Catalog } from '@/resources/catalog'

/** The manifests of the database, loaded once. */
export const useManifestStore = defineStore('manifests', () => {
  const catalog = shallowRef<Catalog | null>(null)
  let loading: Promise<Catalog> | undefined

  function load(): Promise<Catalog> {
    loading ??= gqlClient
      .query({ query: ManifestsDocument })
      .then(({ data }) => (catalog.value = new Catalog(data.manifests)))
      .catch((error) => {
        loading = undefined // The next call tries again
        throw error
      })
    return loading
  }

  return { catalog, load }
})
