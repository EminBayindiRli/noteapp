import { AnimatePresence, motion } from 'framer-motion'
import { HandCoins, Plus } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { Button, Card, Checkbox, DeleteButton, Empty, Input, PageHeader, listItem } from '../components/ui'
import { useStore } from '../store'
import { cn, fmtDate, fmtMoney } from '../utils'

export default function Debts() {
  const { data, add, patch, remove } = useStore()
  const [form, setForm] = useState({ to: '', amount: '', note: '' })
  const [showPaid, setShowPaid] = useState(true)
  const toRef = useRef()

  const open = useMemo(() => data.debts.filter((d) => !d.paid), [data.debts])
  const paid = useMemo(() => data.debts.filter((d) => d.paid).sort((a, b) => (b.paidAt || '').localeCompare(a.paidAt || '')), [data.debts])
  const totalOpen = open.reduce((s, d) => s + Number(d.amount || 0), 0)

  const submit = (e) => {
    e.preventDefault()
    if (!form.to.trim() || !Number(form.amount)) return
    add('debts', { to: form.to.trim(), amount: Number(form.amount), note: form.note.trim(), paid: false })
    setForm({ to: '', amount: '', note: '' })
    toRef.current?.focus()
  }

  const toggle = (d, v) => patch('debts', d.id, { paid: v, paidAt: v ? new Date().toISOString() : null })

  return (
    <div className="px-10 pb-10 max-w-[820px] mx-auto">
      <PageHeader title="Borçlar" subtitle="Kime ne kadar borcun var. Ödediğinde işaretle." />

      <Card className="p-5 mb-5 flex items-center justify-between">
        <div>
          <div className="text-[12px] text-muted font-medium">Kalan toplam borç</div>
          <motion.div key={totalOpen} initial={{ opacity: 0.4, y: 4 }} animate={{ opacity: 1, y: 0 }} className={cn('text-[30px] font-semibold tracking-tight tabular', totalOpen > 0 ? 'text-fg' : 'text-ok')}>
            {fmtMoney(totalOpen)}
          </motion.div>
        </div>
        <div className="text-right text-[12.5px] text-muted leading-relaxed">
          <div>{open.length} ödenmemiş</div>
          <div>{paid.length} ödendi</div>
        </div>
      </Card>

      <Card className="p-3 mb-5">
        <form onSubmit={submit} className="flex items-center gap-2">
          <Input ref={toRef} value={form.to} onChange={(e) => setForm({ ...form, to: e.target.value })} placeholder="Kime? (örn. Ahmet, kredi kartı)" className="flex-[1.2]" />
          <Input type="number" min="0" step="any" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="Tutar ₺" className="w-32" />
          <Input value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Not (isteğe bağlı)" className="flex-1" />
          <Button type="submit" variant="primary" icon={Plus} disabled={!form.to.trim() || !Number(form.amount)}>
            Ekle
          </Button>
        </form>
      </Card>

      <Card className="p-1.5">
        {data.debts.length === 0 ? (
          <Empty icon={HandCoins} title="Borç yok" text="Birine borçlandığında buraya ekle, ödediğinde işaretle." />
        ) : (
          <>
            {open.length === 0 && <div className="px-4 py-5 text-center text-[13px] text-ok font-medium">Tüm borçlar ödendi</div>}
            <AnimatePresence initial={false}>
              {open.map((d) => (
                <DebtRow key={d.id} d={d} onToggle={toggle} onPatch={patch} onRemove={remove} />
              ))}
            </AnimatePresence>

            {paid.length > 0 && (
              <>
                <button
                  onClick={() => setShowPaid((v) => !v)}
                  className="w-full flex items-center gap-2 px-3 pt-4 pb-1.5 text-[11px] font-medium uppercase tracking-wide text-muted hover:text-fg"
                >
                  Ödenenler · {paid.length}
                  <span className="text-[10px]">{showPaid ? '▾' : '▸'}</span>
                </button>
                <AnimatePresence initial={false}>
                  {showPaid && paid.map((d) => <DebtRow key={d.id} d={d} onToggle={toggle} onPatch={patch} onRemove={remove} />)}
                </AnimatePresence>
              </>
            )}
          </>
        )}
      </Card>
    </div>
  )
}

function DebtRow({ d, onToggle, onPatch, onRemove }) {
  return (
    <motion.div {...listItem} className="group flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-surface-2/60">
      <Checkbox checked={d.paid} onChange={(v) => onToggle(d, v)} size={20} label={d.paid ? 'Ödenmedi olarak işaretle' : 'Verdim'} />
      <div className="flex-1 min-w-0">
        <input
          value={d.to}
          onChange={(e) => onPatch('debts', d.id, { to: e.target.value })}
          className={cn('w-full bg-transparent outline-none text-[14px] font-medium', d.paid && 'line-through text-muted')}
        />
        <div className="flex items-center gap-2 text-[11.5px] text-muted">
          <input
            value={d.note || ''}
            onChange={(e) => onPatch('debts', d.id, { note: e.target.value })}
            placeholder="Not ekle"
            className="flex-1 min-w-0 bg-transparent outline-none placeholder:text-muted/50"
          />
          <span className="shrink-0">{d.paid ? `Ödendi · ${fmtDate(d.paidAt)}` : fmtDate(d.createdAt)}</span>
        </div>
      </div>
      {!d.paid && (
        <button
          onClick={() => onToggle(d, true)}
          className="h-7 px-2.5 rounded-lg text-[12px] font-medium text-ok bg-ok-soft opacity-0 group-hover:opacity-100 transition-opacity hover:brightness-95"
        >
          Verdim
        </button>
      )}
      <span className="opacity-0 group-hover:opacity-100 transition-opacity">
        <DeleteButton onConfirm={() => onRemove('debts', d.id)} />
      </span>
      <span className={cn('w-28 text-right text-[15px] font-semibold tabular', d.paid ? 'text-muted line-through' : 'text-fg')}>{fmtMoney(d.amount)}</span>
    </motion.div>
  )
}
