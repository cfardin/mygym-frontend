const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp'])
const maxSize = 5 * 1024 * 1024

export async function uploadImage(file) {
  if (!file) throw new Error('Choose an image to upload.')
  if (!allowedTypes.has(file.type)) throw new Error('Choose a PNG, JPG, or WebP image.')
  if (file.size > maxSize) throw new Error('Images must be 5 MB or smaller.')

  const key = process.env.NEXT_PUBLIC_IMGBB_API_KEY
  if (!key) throw new Error('Image uploads are not configured. Add NEXT_PUBLIC_IMGBB_API_KEY to the project environment.')

  const body = new FormData()
  body.append('image', file)
  const response = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(key)}`, { method: 'POST', body })
  const result = await response.json().catch(() => null)
  if (!response.ok || !result?.success || !result?.data?.url) {
    throw new Error(result?.error?.message || 'The image could not be uploaded. Please try again.')
  }
  return result.data.display_url || result.data.url
}
