// Check-in photos stay in this phone's own database. Nothing is uploaded.
const open = () => new Promise((res, rej) => {
  const r = indexedDB.open('forge-photos', 1)
  r.onupgradeneeded = () => r.result.createObjectStore('p')
  r.onsuccess = () => res(r.result)
  r.onerror = () => rej(r.error)
})
const run = async (mode, fn) => {
  const db = await open()
  return new Promise((res, rej) => {
    const tx = db.transaction('p', mode)
    const req = fn(tx.objectStore('p'))
    tx.oncomplete = () => { db.close(); res(req.result) }
    tx.onerror = () => { db.close(); rej(tx.error) }
  })
}
export const savePhoto = (date, data) => run('readwrite', s => s.put(data, date))
export const getPhoto = date => run('readonly', s => s.get(date))
export const photoDates = () => run('readonly', s => s.getAllKeys())
export const deletePhoto = date => run('readwrite', s => s.delete(date))

/** Shrink a camera shot so months of photos fit comfortably. */
export function shrink(file, max = 900) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = img.width * k
      c.height = img.height * k
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      res(c.toDataURL('image/jpeg', 0.82))
    }
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('bad image')) }
    img.src = url
  })
}
