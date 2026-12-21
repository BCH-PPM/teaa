import { useEffect, useMemo, useRef, useState } from 'react'
import { useBrands } from './useBrands'
import { Nav, SiteFooter } from './Pages'

const fmt = v => { const r = Math.round(v * 10) / 10; return r % 1 ? r.toFixed(1) : String(r) }
const rng = (a, f) => a[0] === a[1] ? 'وزنة ثابتة' : `المدى ${fmt(a[0] * f)} – ${fmt(a[1] * f)} غ`
const pick = (a, st) => (st === 0 ? a[0] : st === 2 ? a[1] : (a[0] + a[1]) / 2)
const norm = s => (s || '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase()
const PRESETS = [250, 500, 750, 1000, 1500, 2000]

const load = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v) } catch { return d } }
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* */ } }

export default function Calculator() {
  const { brands } = useBrands({ instant: true })
  const [sel, setSel] = useState(() => load('teaSel', null))
  const [ml, setMl] = useState(() => load('teaMl', 1000))
  const [sweet, setSweet] = useState(() => load('teaSweet', true))
  const [st, setSt] = useState(() => load('teaSt', 1))
  const [q, setQ] = useState('')
  const resRef = useRef(null)

  useEffect(() => save('teaSel', sel), [sel])
  useEffect(() => save('teaMl', ml), [ml])
  useEffect(() => save('teaSweet', sweet), [sweet])
  useEffect(() => save('teaSt', st), [st])

  const visible = useMemo(() => (brands || []).filter(b => !b.hidden), [brands])
  const b = visible.find(x => x.id === sel) || visible[0]
  const list = visible.filter(x => !q || norm(x.n + ' ' + x.d).includes(norm(q)))

  const f = Math.max(0, +ml || 0) / 1000
  const tr = b ? (sweet ? b.t : b.x) : [0, 0]

  return (
    <>
      <Nav />
      <header className="hdr">
        <div className="wrap">
          <Glass />
          <div>
            <h1>وزنات الشاهي</h1>
            <p>اختر الشاي واكتب كمية الماء، ويطلع لك كم شاي وكم سكر</p>
          </div>
        </div>
      </header>

      <section className="res" ref={resRef}>
        <div className="wrap">
          <div className="rc" aria-live="polite">
            {!b ? <div className="nm">جاري التحميل…</div> : (
              <>
                <div className="nm">{b.n}{b.d ? ' — ' + b.d : ''}</div>
                <div className="grid2">
                  <div className="cell">
                    <small>الشاهي</small>
                    <div className="big">{fmt(pick(tr, st) * f)}<span>غ</span></div>
                    <div className="rng">{rng(tr, f)}</div>
                  </div>
                  <div className="cell">
                    <small>السكر</small>
                    <div className="big">{sweet ? fmt(pick(b.s, st) * f) : 0}<span>غ</span></div>
                    <div className="rng">{sweet ? rng(b.s, f) : 'بدون سكر'}</div>
                  </div>
                </div>
                <div className="kh">
                  <span>الخدرة {b.k} دقيقة</span>
                  <span>{f ? fmt(+ml) + ' مل' : 'اكتب كمية الماء'}</span>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="wrap">
        <div className="ctl">
          <label htmlFor="ml">كمية الماء</label>
          <div className="ml">
            <input id="ml" type="number" inputMode="numeric" min="50" step="50" value={ml} onChange={e => setMl(e.target.value)} />
            <b>مل</b>
          </div>
          <div className="pre">
            {PRESETS.map(v => (
              <button key={v} type="button" onClick={() => setMl(v)}>{v >= 1000 ? v / 1000 + ' لتر' : v + ' مل'}</button>
            ))}
          </div>

          <span className="lbl">السكر</span>
          <Seg value={sweet ? 1 : 0} onChange={v => setSweet(v === 1)} opts={[[1, 'مع سكر'], [0, 'بدون سكر']]} name="sw" />

          <span className="lbl">الثقل</span>
          <Seg value={st} onChange={setSt} opts={[[0, 'خفيف'], [1, 'وسط'], [2, 'ثقيل']]} name="st" last />
        </div>
      </section>

      <section className="wrap brands">
        <h2>اختر الشاي</h2>
        <input className="search" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="ابحث: ربيع، الوزة، أبوجبل…" aria-label="ابحث عن نوع الشاي" />
        <div className="blist">
          {list.map(x => (
            <button key={x.id} type="button" aria-pressed={b && x.id === b.id}
              onClick={() => { setSel(x.id); resRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }) }}>
              <b>{x.n}</b><small>{x.d || '\u00a0'}</small>
            </button>
          ))}
          {brands && !list.length && <div className="empty">ما لقيت هالنوع، جرّب اسم ثاني.</div>}
        </div>
        <footer className="foot">
          الوزنات من «وزنات ملك الشواهي» (@shawhe7). المعادلة: كمية الماء × جرام اللتر ÷ 1000.
          الماء الصحي أملاحه بين 100 و150، ولا تغلي الشاي، ضعه بعد ما يهدأ فوران الماء.
          <SiteFooter />
        </footer>
      </section>
    </>
  )
}

function Seg({ value, onChange, opts, name, last }) {
  return (
    <div className="seg" style={{ '--n': opts.length, marginBottom: last ? 0 : undefined }}>
      {opts.map(([v, l]) => (
        <div key={v}>
          <input type="radio" name={name} id={name + v} checked={value === v} onChange={() => onChange(v)} />
          <label htmlFor={name + v}>{l}</label>
        </div>
      ))}
    </div>
  )
}

export function Glass() {
  return (
    <svg className="glass" viewBox="0 0 58 70" aria-hidden="true">
      <path d="M12 6h34c-1 10-7 16-7 28s6 18 7 28H12c1-10 7-16 7-28S13 16 12 6z" fill="#b8341f" stroke="#5a1a10" strokeWidth="2" />
      <path d="M14 10h30c-1 4-3 7-4 10H18c-1-3-3-6-4-10z" fill="#f6efe5" opacity=".75" />
      <ellipse cx="29" cy="64" rx="27" ry="5" fill="#e9dcc8" stroke="#8a6a50" strokeWidth="1.5" />
    </svg>
  )
}
