import { useEffect, useState } from 'react'
import { ref, onValue } from 'firebase/database'
import { db } from './firebase'
import { DEFAULT_BRANDS } from './data'

// يقرأ البراندات من Firebase مباشرة، ويرجع للوزنات الأساسية إذا القاعدة فاضية أو غير متصلة
export function useBrands() {
  const [brands, setBrands] = useState(null)
  const [fromDb, setFromDb] = useState(false)

  useEffect(() => {
    if (!db) { setBrands(withIds(DEFAULT_BRANDS)); return }
    // إذا تأخر الاتصال، اعرض الوزنات الأساسية لين توصل البيانات
    const t = setTimeout(() => setBrands(b => b || withIds(DEFAULT_BRANDS)), 4000)
    const off = onValue(
      ref(db, 'brands'),
      snap => {
        const v = snap.val()
        if (v) {
          setBrands(Object.entries(v).map(([id, b]) => ({ id, ...b })).sort((a, b) => (a.order ?? 0) - (b.order ?? 0)))
          setFromDb(true)
        } else {
          setBrands(withIds(DEFAULT_BRANDS))
          setFromDb(false)
        }
      },
      () => { setBrands(withIds(DEFAULT_BRANDS)); setFromDb(false) }
    )
    return () => { clearTimeout(t); off() }
  }, [])

  return { brands, fromDb }
}

const withIds = list => list.map((b, i) => ({ id: 'd' + i, ...b }))
