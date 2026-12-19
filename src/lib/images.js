import { supabase } from './supabase'

const BUCKET = 'review-images'

const canvasToFile = async (canvas, name) => {
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.88))
  return new File([blob], name, { type: 'image/jpeg' })
}

// Shrinks big phone photos before upload so the free storage lasts.
async function compress(file, maxSize = 1600) {
  if (!file.type.startsWith('image/') || file.type === 'image/gif' || file.type === 'image/svg+xml') {
    return file
  }
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#fff' // keeps transparent PNGs from turning black
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return canvasToFile(canvas, file.name.replace(/\.\w+$/, '') + '.jpg')
}

// Crops to a centred square, the shape of a profile picture.
async function squareCrop(file, size = 512) {
  const bitmap = await createImageBitmap(file)
  const side = Math.min(bitmap.width, bitmap.height)
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, size, size)
  return canvasToFile(canvas, 'avatar.jpg')
}

async function upload(file, prefix = '') {
  const { data: userData } = await supabase.auth.getUser()
  const safeName = file.name.replace(/[^\w.]+/g, '-')
  const path = `${userData.user.id}/${prefix}${crypto.randomUUID()}-${safeName}`
  const { error } = await supabase.storage.from(BUCKET).upload(path, file)
  if (error) throw error
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
}

export async function uploadImage(original) {
  return upload(await compress(original))
}

export async function uploadAvatar(original) {
  return upload(await squareCrop(original), 'avatar-')
}
