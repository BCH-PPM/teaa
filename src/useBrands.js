import { useEffect, useState } from 'react'
import { ref, onValue } from 'firebase/database'
import { db } from './firebase'
import { DEFAULT_BRANDS } from './data'

const CACHE = 'teaBrandsCache'
const readCache = () => { try { return JSON.parse(localStorage.getItem(CACHE)) } catch { return null } }
const writeCache = v => { try { localStorage.setItem(CACHE, JSON.stringify(v)) } catch { /* */ } }

// يقرأ البراندات من Firebase مباشرة.
// instant: يعرض فورًا آخر نسخة محفوظة في الجهاز (أو الوزنات الأساسية) لين توصل البيانات — للحاسبة.
// لوحة التحكم ما تستخدمه، عشان تشوف حالة القاعدة الحقيقية.
export function useBrands({ instant = false } = {}) {
  const [brands, setBrands] = useState(() => (instant ? readCache() || withIds(DEFAULT_BRANDS) : null))
  const [fromDb, setFromDb] = useState(false)

  useEffect(() => {
    if (!db) { setBrands(withIds(DEFAULT_BRANDS)); return }
    const t = setTimeout(() => setBrands(b => b || withIds(DEFAULT_BRANDS)), 4000)
    const off = onValue(
      ref(db, 'brands'),
      snap => {
        const v = snap.val()
        if (v) {
          const list = Object.entries(v).map(([id, b]) => ({ id, ...b })).sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
          setBrands(list); setFromDb(true); writeCache(list)
        } else {
          setBrands(withIds(DEFAULT_BRANDS)); setFromDb(false)
        }
      },
      () => { setBrands(b => b || withIds(DEFAULT_BRANDS)); setFromDb(false) }
    )
    return () => { clearTimeout(t); off() }
  }, [])

  return { brands, fromDb }
}

const withIds = list => list.map((b, i) => ({ id: 'd' + i, ...b }))
