import { motion } from 'framer-motion'
import { ArrowRight, Briefcase, CalendarClock, HandCoins, KanbanSquare, Repeat } from 'lucide-react'
import { Badge, Card, CardHeader, Checkbox, Empty, Ring } from '../components/ui'
import { CLIENT_STATUS, byValue } from '../constants'
import { useStore } from '../store'
import { cn, daysUntil, fmtMoney, greeting, relDay, routineStreak, today } from '../utils'

const container = { animate: { transition: { staggerChildren: 0.04 } } }
const child = { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0, transition: { duration: 0.25 } } }

export default function Dashboard({ go }) {
  const { data, patch } = useStore()
  const t = today()

  const routinesDone = data.routines.filter((r) => r.log?.[t]).length
  const board = data.tasks.filter((x) => !x.clientId)
  const doing = board.filter((x) => x.stage === 'doing').sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
  const todo = board.filter((x) => x.stage === 'todo')
  const openDebts = data.debts.filter((d) => !d.paid)
  const debtTotal = openDebts.reduce((s, d) => s + Number(d.amount || 0), 0)
  const activeClients = data.clients.filter((c) => c.status === 'devam' || c.status === 'teklif')
  const deadlines = data.clients
    .filter((c) => c.deadline && !['tamamlandi', 'iptal'].includes(c.status) && daysUntil(c.deadline) <= 14)
    .sort((a, b) => a.deadline.localeCompare(b.deadline))

  const toggleRoutine = (r) =>
    patch('routines', r.id, (x) => {
      const log = { ...(x.log || {}) }
      if (log[t]) delete log[t]
      else log[t] = true
      return { log }
    })

  const name = data.settings.name?.trim()
  const total = data.routines.length

  return (
    <motion.div variants={container} initial="initial" animate="animate" className="px-10 pb-10 max-w-[1180px] mx-auto">
      <motion.div variants={child} className="mb-7">
        <h1 className="text-[26px] font-semibold tracking-tight">
          {greeting()}
          {name ? `, ${name}` : ''}
        </h1>
        <p className="text-[13.5px] text-muted mt-1">
          {total ? `Rutinlerin ${routinesDone}/${total}` : 'Bugün de güzel bir gün'}
          {doing.length ? ` · ${doing.length} iş yapılıyor` : ''}
        </p>
      </motion.div>

      <motion.div variants={child} className="grid grid-cols-4 gap-4 mb-5">
        <Stat
          icon={Repeat}
          label="Bugünkü rutin"
          value={`${routinesDone}/${total}`}
          onClick={() => go('routines')}
          extra={<Ring value={total ? routinesDone / total : 0} size={38} stroke={4} />}
        />
        <Stat icon={KanbanSquare} label="Yapılıyor" value={doing.length} hint={`${todo.length} kart sırada`} onClick={() => go('board')} />
        <Stat icon={HandCoins} label="Kalan borç" value={fmtMoney(debtTotal)} hint={`${openDebts.length} ödenmemiş`} onClick={() => go('debts')} />
        <Stat icon={Briefcase} label="Aktif müşteri" value={activeClients.length} hint={`${data.clients.length} toplam`} onClick={() => go('clients')} />
      </motion.div>

      <div className="grid grid-cols-[1.15fr_1fr] gap-5">
        <motion.div variants={child}>
          <Card>
            <CardHeader title="Günlük rutin" icon={Repeat} action={<Link onClick={() => go('routines')}>Düzenle</Link>} />
            <div className="px-2 pb-2">
              {total === 0 ? (
                <Empty title="Rutin eklenmemiş" text="Spor, okuma, e-posta kontrolü gibi her gün yaptıklarını Rutinler bölümünden ekle." className="py-10" />
              ) : (
                data.routines.map((r) => {
                  const on = !!r.log?.[t]
                  const streak = routineStreak(r.log)
                  return (
                    <div
                      key={r.id}
                      onClick={() => toggleRoutine(r)}
                      className="flex items-center gap-3 px-2.5 py-2.5 rounded-lg hover:bg-surface-2/60 cursor-pointer"
                    >
                      <Checkbox checked={on} onChange={() => toggleRoutine(r)} size={20} />
                      <span className={cn('flex-1 text-[13.5px] transition-colors', on && 'text-muted line-through')}>{r.title}</span>
                      {streak > 1 && <span className="text-[11.5px] text-warn tabular">{streak} gün</span>}
                    </div>
                  )
                })
              )}
            </div>
          </Card>
        </motion.div>

        <div className="space-y-5">
          <motion.div variants={child}>
            <Card>
              <CardHeader title="Şu an yapılıyor" icon={KanbanSquare} action={<Link onClick={() => go('board')}>Pano</Link>} />
              <div className="px-3 pb-3 space-y-2">
                {doing.length === 0 ? (
                  <Empty title="Yapılan iş yok" text="Panoda bir kartı Yapılıyor sütununa sürükle." className="py-8" />
                ) : (
                  doing.slice(0, 6).map((x) => (
                    <button
                      key={x.id}
                      onClick={() => go('board')}
                      className="w-full text-left flex items-start gap-2.5 rounded-lg border border-line bg-surface px-3 py-2.5 text-[13px] hover:border-surface-3 transition-colors"
                    >
                      <span className="mt-1.5 size-1.5 rounded-full bg-accent shrink-0" />
                      <span className="line-clamp-2">{x.title}</span>
                    </button>
                  ))
                )}
              </div>
            </Card>
          </motion.div>

          {deadlines.length > 0 && (
            <motion.div variants={child}>
              <Card>
                <CardHeader title="Yaklaşan teslimler" icon={CalendarClock} action={<Link onClick={() => go('clients')}>Müşteriler</Link>} />
                <div className="px-2 pb-2">
                  {deadlines.map((c) => {
                    const st = byValue(CLIENT_STATUS, c.status)
                    const n = daysUntil(c.deadline)
                    return (
                      <button
                        key={c.id}
                        onClick={() => go('clients', c.id)}
                        className="w-full flex items-center gap-3 px-2.5 py-2 rounded-lg hover:bg-surface-2/60 text-left"
                      >
                        <Avatar name={c.name} />
                        <div className="flex-1 min-w-0">
                          <div className="text-[13px] font-medium truncate">{c.name}</div>
                          <div className="text-[11.5px] text-muted truncate">{c.service || c.company}</div>
                        </div>
                        <Badge tone={st.tone} dot>{st.label}</Badge>
                        <span className={cn('text-[12px] w-20 text-right tabular', n < 0 ? 'text-bad' : n <= 3 ? 'text-warn' : 'text-muted')}>
                          {relDay(c.deadline)}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </Card>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  )
}

function Stat({ icon: Icon, label, value, hint, extra, onClick, valueClass }) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.15 }}
      className="text-left rounded-xl bg-surface border border-line shadow-card p-4 hover:border-surface-3 transition-colors"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2 text-[12px] text-muted font-medium">
          <Icon size={14} />
          {label}
        </div>
        {extra}
      </div>
      <div className={cn('text-[22px] font-semibold tracking-tight mt-1.5 tabular', valueClass)}>{value}</div>
      {hint && <div className="text-[11.5px] text-muted mt-0.5">{hint}</div>}
    </motion.button>
  )
}

function Link({ children, onClick }) {
  return (
    <button onClick={onClick} className="group flex items-center gap-1 text-[12px] text-muted hover:text-accent transition-colors">
      {children}
      <ArrowRight size={12} className="transition-transform group-hover:translate-x-0.5" />
    </button>
  )
}

const avatarColors = ['bg-accent-soft text-accent', 'bg-violet-soft text-violet', 'bg-ok-soft text-ok', 'bg-warn-soft text-warn', 'bg-bad-soft text-bad']
export function Avatar({ name = '?', size = 32 }) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toLocaleUpperCase('tr-TR'))
    .join('')
  const idx = [...name].reduce((s, ch) => s + ch.charCodeAt(0), 0) % avatarColors.length
  return (
    <div className={cn('shrink-0 rounded-lg grid place-items-center font-semibold', avatarColors[idx])} style={{ width: size, height: size, fontSize: size * 0.36 }}>
      {initials || '?'}
    </div>
  )
}
