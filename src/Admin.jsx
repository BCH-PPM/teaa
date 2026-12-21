import { useEffect, useState } from 'react'
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth'
import { ref, get, set, update, remove, push } from 'firebase/database'
import { auth, db, configured } from './firebase'
import { useBrands } from './useBrands'
import { DEFAULT_BRANDS } from './data'
import { Glass } from './Calculator'

const EMPTY = { n: '', d: '', s: ['', ''], t: ['', ''], x: ['', ''], k: '', hidden: false }

export default function Admin() {
  const [user, setUser] = useState(undefined)
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    if (!auth) { setUser(null); return }
    return onAuthStateChanged(auth, async u => {
      setUser(u)
      if (u) {
        try { setIsAdmin((await get(ref(db, 'admins/' + u.uid))).val() === true) } catch { setIsAdmin(false) }
      } else setIsAdmin(false)
    })
  }, [])

  return (
    <>
      <header className="hdr">
        <div className="wrap">
          <Glass />
          <div>
            <h1>لوحة التحكم</h1>
            <p>إدارة وزنات الشاهي · <a href="/">فتح الحاسبة</a></p>
          </div>
          {user && <button className="btn ghost out" onClick={() => signOut(auth)}>خروج</button>}
        </div>
      </header>
      <main className="wrap">
        {!configured ? <Note>لازم تلصق إعدادات Firebase في ملف <code>src/firebase.js</code> أول.</Note>
          : user === undefined ? <Note>جاري التحميل…</Note>
          : !user ? <Login />
          : !isAdmin ? <Note>حسابك مسجّل، لكنه ما عنده صلاحية تعديل. أضف هذا الرقم في Firebase تحت <code>admins</code> بقيمة <code>true</code>:<br /><code className="uid">{user.uid}</code></Note>
          : <Panel />}
      </main>
    </>
  )
}

function Note({ children }) { return <div className="card note">{children}</div> }

function Login() {
  const [email, setEmail] = useState('')
  const [pass, setPass] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const go = async e => {
    e.preventDefault(); setErr(''); setBusy(true)
    try { await signInWithEmailAndPassword(auth, email.trim(), pass) }
    catch { setErr('الإيميل أو كلمة المرور غير صحيحة') }
    setBusy(false)
  }
  return (
    <form className="card login" onSubmit={go}>
      <h2>تسجيل الدخول</h2>
      <label>الإيميل<input type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="username" /></label>
      <label>كلمة المرور<input type="password" value={pass} onChange={e => setPass(e.target.value)} required autoComplete="current-password" /></label>
      {err && <div className="err">{err}</div>}
      <button className="btn" disabled={busy}>{busy ? '…' : 'دخول'}</button>
    </form>
  )
}

function Panel() {
  const { brands, fromDb } = useBrands()
  const [edit, setEdit] = useState(null) // { id|null, data }
  const [q, setQ] = useState('')
  const [msg, setMsg] = useState('')
  const [confirmDel, setConfirmDel] = useState(null)

  const flash = m => { setMsg(m); setTimeout(() => setMsg(''), 2500) }

  const [confirmReset, setConfirmReset] = useState(false)

  const writeDefaults = async () => {
    const obj = {}
    DEFAULT_BRANDS.forEach(b => { obj[push(ref(db, 'brands')).key] = b })
    await set(ref(db, 'brands'), obj)
  }

  const seed = async () => {
    // حماية: لا تكتب فوق بيانات موجودة
    if ((await get(ref(db, 'brands'))).exists()) return flash('الوزنات موجودة من قبل')
    await writeDefaults()
    flash('تم إدخال الوزنات الأساسية')
  }

  const resetAll = async () => {
    await writeDefaults()
    setConfirmReset(false)
    flash('تم استبدال الوزنات بالقائمة المحدثة')
  }

  const saveBrand = async (id, data) => {
    const clean = {
      n: data.n.trim(), d: data.d.trim(), k: String(data.k).trim(), hidden: !!data.hidden,
      s: data.s.map(Number), t: data.t.map(Number), x: data.x.map(Number),
    }
    if (id) await update(ref(db, 'brands/' + id), clean)
    else await set(push(ref(db, 'brands')), { ...clean, order: brands.length ? Math.max(...brands.map(b => b.order ?? 0)) + 1 : 0 })
    setEdit(null); flash('تم الحفظ')
  }

  const move = async (i, dir) => {
    const a = brands[i], b = brands[i + dir]
    if (!a || !b) return
    await update(ref(db, 'brands'), { [a.id + '/order']: b.order ?? i + dir, [b.id + '/order']: a.order ?? i })
  }

  const toggle = b => update(ref(db, 'brands/' + b.id), { hidden: !b.hidden })
  const del = async b => { await remove(ref(db, 'brands/' + b.id)); setConfirmDel(null); flash('تم الحذف') }

  if (!brands) return <Note>جاري التحميل…</Note>

  if (!fromDb) return (
    <div className="card note">
      <h2>القاعدة فاضية</h2>
      <p>الحاسبة الحين تعرض الوزنات الأساسية من الملف ({DEFAULT_BRANDS.length} نوع). اضغط الزر عشان تنقلها لقاعدة البيانات وتقدر تعدّلها.</p>
      <button className="btn" onClick={seed}>إدخال الوزنات الأساسية</button>
    </div>
  )

  const norm = s => (s || '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase()
  const shown = brands.map((b, i) => ({ b, i })).filter(({ b }) => !q || norm(b.n + ' ' + b.d).includes(norm(q)))

  return (
    <>
      <div className="bar">
        <input className="search" type="search" placeholder="ابحث…" value={q} onChange={e => setQ(e.target.value)} aria-label="بحث" />
        <button className="btn" onClick={() => setEdit({ id: null, data: structuredClone(EMPTY) })}>+ إضافة شاي</button>
      </div>
      <p className="count">{brands.length} نوع · {brands.filter(b => b.hidden).length} مخفي</p>

      <div className="rows">
        {shown.map(({ b, i }) => (
          <div key={b.id} className={'row' + (b.hidden ? ' off' : '')}>
            <div className="info">
              <b>{b.n}</b>{b.d && <small>{b.d}</small>}
              <div className="nums">
                <span>سكر {b.s.join('–')}</span>
                <span>شاي {b.t.join('–')}</span>
                <span>بدون سكر {b.x.join('–')}</span>
                <span>خدرة {b.k}د</span>
              </div>
            </div>
            <div className="acts">
              {!q && <>
                <button className="ic" onClick={() => move(i, -1)} disabled={i === 0} aria-label="فوق">▲</button>
                <button className="ic" onClick={() => move(i, 1)} disabled={i === brands.length - 1} aria-label="تحت">▼</button>
              </>}
              <button className="btn ghost sm" onClick={() => toggle(b)}>{b.hidden ? 'إظهار' : 'إخفاء'}</button>
              <button className="btn sm" onClick={() => setEdit({ id: b.id, data: structuredClone({ ...EMPTY, ...b }) })}>تعديل</button>
            </div>
          </div>
        ))}
      </div>

      {edit && <Editor init={edit} onCancel={() => setEdit(null)} onSave={saveBrand}
        onDelete={edit.id ? () => setConfirmDel(brands.find(b => b.id === edit.id)) : null} />}

      {confirmDel && (
        <div className="modal" onClick={() => setConfirmDel(null)}>
          <div className="card" onClick={e => e.stopPropagation()}>
            <h2>حذف «{confirmDel.n}{confirmDel.d ? ' — ' + confirmDel.d : ''}»؟</h2>
            <p>ما تقدر ترجعه بعد الحذف. إذا تبغى توقفه مؤقتًا استخدم «إخفاء».</p>
            <div className="btns">
              <button className="btn danger" onClick={async () => { await del(confirmDel); setEdit(null) }}>احذف</button>
              <button className="btn ghost" onClick={() => setConfirmDel(null)}>إلغاء</button>
            </div>
          </div>
        </div>
      )}

      <div className="reset">
        <button className="btn ghost" onClick={() => setConfirmReset(true)}>
          استبدال كل الوزنات بالقائمة المحدثة ({DEFAULT_BRANDS.length} نوع)
        </button>
      </div>

      {confirmReset && (
        <div className="modal" onClick={() => setConfirmReset(false)}>
          <div className="card" onClick={e => e.stopPropagation()}>
            <h2>استبدال كل الوزنات؟</h2>
            <p>بينحذف كل الموجود الحين ({brands.length} نوع)، بما فيها أي تعديل أو إضافة سويتها، وتنحط مكانها القائمة المحدثة ({DEFAULT_BRANDS.length} نوع). ما تقدر ترجع القديمة بعدها.</p>
            <div className="btns">
              <button className="btn danger" onClick={resetAll}>استبدل</button>
              <button className="btn ghost" onClick={() => setConfirmReset(false)}>إلغاء</button>
            </div>
          </div>
        </div>
      )}

      {msg && <div className="toast">{msg}</div>}
    </>
  )
}

function Editor({ init, onCancel, onSave, onDelete }) {
  const [d, setD] = useState(init.data)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const setR = (key, i, v) => setD(p => ({ ...p, [key]: p[key].map((x, j) => (j === i ? v : x)) }))

  const submit = async e => {
    e.preventDefault()
    const bad = ['s', 't', 'x'].some(k => d[k].some(v => v === '' || isNaN(+v)) || +d[k][0] > +d[k][1])
    if (!d.n.trim()) return setErr('اكتب اسم الشاي')
    if (bad) return setErr('تأكد من الأرقام: كل خانة لازم فيها رقم، و«من» ما تكون أكبر من «إلى»')
    setErr(''); setBusy(true)
    try { await onSave(init.id, d) } catch { setErr('ما انحفظ، تأكد من الاتصال والصلاحية') }
    setBusy(false)
  }

  const Range = ({ k, label }) => (
    <fieldset>
      <legend>{label} <small>(غرام للتر)</small></legend>
      <div className="two">
        <label>من<input type="number" step="0.25" inputMode="decimal" value={d[k][0]} onChange={e => setR(k, 0, e.target.value)} /></label>
        <label>إلى<input type="number" step="0.25" inputMode="decimal" value={d[k][1]} onChange={e => setR(k, 1, e.target.value)} /></label>
      </div>
    </fieldset>
  )

  return (
    <div className="modal" onClick={onCancel}>
      <form className="card editor" onClick={e => e.stopPropagation()} onSubmit={submit}>
        <h2>{init.id ? 'تعديل الشاي' : 'إضافة شاي'}</h2>
        <label>الاسم<input value={d.n} onChange={e => setD({ ...d, n: e.target.value })} placeholder="مثال: ربيع" /></label>
        <label>النوع أو التعبئة <small>(اختياري)</small><input value={d.d} onChange={e => setD({ ...d, d: e.target.value })} placeholder="مثال: تعبئة جدة، OP1" /></label>
        {Range({ k: 's', label: 'السكر' })}
        {Range({ k: 't', label: 'الشاي مع سكر' })}
        {Range({ k: 'x', label: 'الشاي بدون سكر' })}
        <label>الخدرة بالدقائق<input value={d.k} onChange={e => setD({ ...d, k: e.target.value })} placeholder="مثال: 25 أو 25–30" /></label>
        <label className="chk"><input type="checkbox" checked={!!d.hidden} onChange={e => setD({ ...d, hidden: e.target.checked })} /> مخفي عن الحاسبة</label>
        {err && <div className="err">{err}</div>}
        <div className="btns">
          <button className="btn" disabled={busy}>{busy ? '…' : 'حفظ'}</button>
          <button type="button" className="btn ghost" onClick={onCancel}>إلغاء</button>
          {onDelete && <button type="button" className="btn danger push" onClick={onDelete}>حذف</button>}
        </div>
      </form>
    </div>
  )
}
