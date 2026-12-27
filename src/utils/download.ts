import { shortHash } from '@/resources/format'

export function saveFile(content: Blob, name: string) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(content)
  link.download = name
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(link.href)
}

/** `sshd_config` → `sshd_config_commit-name_1a2b3c4d`, before the extension if there is one. */
export function versionedName(name: string, commit: string, hash: string): string {
  const suffix = `_${commit.replace(/[^a-zA-Z0-9]+/g, '-')}_${shortHash(hash)}`
  const dot = name.lastIndexOf('.')
  return dot < 0 ? name + suffix : name.slice(0, dot) + suffix + name.slice(dot)
}

/** `name` is the real name of the file: the API needs it to find some of them. */
export async function downloadFile(hash: string, name: string, saveAs: string) {
  const url = new URL(`/blob/${hash}`, import.meta.env.VITE_OSWATCHER_API_URI)
  url.searchParams.set('filename', name)
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Download failed: ${response.status} ${response.statusText}`)
  }
  saveFile(await response.blob(), saveAs)
}
