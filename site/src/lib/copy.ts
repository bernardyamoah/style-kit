import { useToast } from '@/components/ui/toast'

// Copy to the clipboard and say so with the kit's own toast.

export function useCopy() {
  const toast = useToast()
  return async (text: string, what = 'Copied') => {
    try {
      await navigator.clipboard.writeText(text)
      toast(what)
    } catch {
      toast('Couldn’t copy. Select it and copy by hand.', { error: true })
    }
  }
}
