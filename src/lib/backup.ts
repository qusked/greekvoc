/** Hands a text file to the learner: the share sheet where there is one (reliable in installed iPhone apps), else a download. */
export async function saveFile(name: string, text: string): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const file = new File([text], name, { type: 'application/json' })
  const phone = matchMedia('(pointer: coarse)').matches
  if (phone && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] })
      return 'shared'
    } catch (e) {
      // InvalidStateError: a second tap while the share sheet is already opening.
      if (['AbortError', 'InvalidStateError'].includes((e as Error).name)) return 'cancelled'
      // Sharing was refused: fall through to a download.
    }
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(file)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000)
  return 'downloaded'
}
