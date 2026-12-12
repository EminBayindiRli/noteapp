import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { AnimatePresence, motion } from 'framer-motion'
import { Plus, Trash2, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { DeleteButton } from '../components/ui'
import { useStore } from '../store'
import { cn } from '../utils'

export const STAGES = [
  { id: 'todo', label: 'Yapılacak', dot: 'bg-muted', ring: 'ring-surface-3' },
  { id: 'doing', label: 'Yapılıyor', dot: 'bg-accent', ring: 'ring-accent/40' },
  { id: 'done', label: 'Bitti', dot: 'bg-ok', ring: 'ring-ok/40' },
]

// Genel yapılacaklar: müşteriye bağlı olmayan görevler
const groupTasks = (tasks) => {
  const g = { todo: [], doing: [], done: [] }
  tasks
    .filter((t) => !t.clientId)
    .slice()
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .forEach((t) => (g[t.stage] || g.todo).push(t.id))
  return g
}

export default function Board() {
  const { data, add, patch, remove, update } = useStore()
  const byId = useMemo(() => Object.fromEntries(data.tasks.map((t) => [t.id, t])), [data.tasks])
  const [cols, setCols] = useState(() => groupTasks(data.tasks))
  const [activeId, setActiveId] = useState(null)

  // Sürükleme yokken depodaki değişiklikleri yansıt
  useEffect(() => {
    if (!activeId) setCols(groupTasks(data.tasks))
  }, [data.tasks, activeId])

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const findCol = (id) => (cols[id] ? id : Object.keys(cols).find((k) => cols[k].includes(id)))

  const commit = (next) => {
    const pos = {}
    Object.entries(next).forEach(([stage, ids]) => ids.forEach((id, i) => (pos[id] = { stage, order: i })))
    update((p) => ({
      ...p,
      tasks: p.tasks.map((t) => {
        const np = pos[t.id]
        if (!np) return t
        const done = np.stage === 'done'
        return { ...t, stage: np.stage, order: np.order, done, doneAt: done ? t.doneAt || new Date().toISOString() : null }
      }),
    }))
  }

  const onDragOver = ({ active, over }) => {
    if (!over) return
    const from = findCol(active.id)
    const to = findCol(over.id)
    if (!from || !to || from === to) return
    setCols((c) => {
      const toItems = c[to]
      const overIndex = toItems.indexOf(over.id)
      const index = overIndex >= 0 ? overIndex : toItems.length
      return {
        ...c,
        [from]: c[from].filter((id) => id !== active.id),
        [to]: [...toItems.slice(0, index), active.id, ...toItems.slice(index)],
      }
    })
  }

  const onDragEnd = ({ active, over }) => {
    setActiveId(null)
    if (!over) return setCols(groupTasks(data.tasks))
    const col = findCol(active.id)
    const overCol = findCol(over.id)
    let next = cols
    if (col && col === overCol) {
      const oldI = cols[col].indexOf(active.id)
      const newI = cols[col].indexOf(over.id)
      if (newI >= 0 && oldI !== newI) next = { ...cols, [col]: arrayMove(cols[col], oldI, newI) }
    }
    setCols(next)
    commit(next)
  }

  const addCard = (stage, title) => {
    const max = Math.max(-1, ...cols[stage].map((id) => byId[id]?.order ?? 0))
    add('tasks', { title, stage, order: max + 1, done: stage === 'done', clientId: '' })
  }

  const clearDone = () => {
    if (!window.confirm(`Bitti sütunundaki ${cols.done.length} kart silinsin mi?`)) return
    const ids = new Set(cols.done)
    update((p) => ({ ...p, tasks: p.tasks.filter((t) => !ids.has(t.id)) }))
  }

  const total = cols.todo.length + cols.doing.length + cols.done.length

  return (
    <div className="h-full flex flex-col px-10 pb-8">
      <div className="flex items-end justify-between mb-5">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight">Yapılacaklar</h1>
          <p className="text-[13px] text-muted mt-0.5">Kartları sürükleyerek ilerlet. Çift tıklayarak düzenle.</p>
        </div>
        {total > 0 && (
          <div className="text-[12px] text-muted tabular">
            {cols.done.length}/{total} bitti
          </div>
        )}
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={({ active }) => setActiveId(active.id)}
        onDragOver={onDragOver}
        onDragEnd={onDragEnd}
        onDragCancel={() => {
          setActiveId(null)
          setCols(groupTasks(data.tasks))
        }}
      >
        <div className="flex-1 min-h-0 grid grid-cols-3 gap-4">
          {STAGES.map((s) => (
            <Column
              key={s.id}
              stage={s}
              ids={cols[s.id]}
              byId={byId}
              onAdd={(title) => addCard(s.id, title)}
              onEdit={(id, title) => patch('tasks', id, { title })}
              onDelete={(id) => remove('tasks', id)}
              onClear={s.id === 'done' && cols.done.length > 0 ? clearDone : null}
            />
          ))}
        </div>
        <DragOverlay dropAnimation={{ duration: 180, easing: 'cubic-bezier(0.2, 0, 0, 1)' }}>
          {activeId && byId[activeId] ? <CardBody title={byId[activeId].title} overlay done={findCol(activeId) === 'done'} /> : null}
        </DragOverlay>
      </DndContext>
    </div>
  )
}

function Column({ stage, ids, byId, onAdd, onEdit, onDelete, onClear }) {
  const { setNodeRef, isOver } = useDroppable({ id: stage.id })
  const [adding, setAdding] = useState(false)
  const [text, setText] = useState('')
  const inputRef = useRef()

  useEffect(() => {
    if (adding) inputRef.current?.focus()
  }, [adding])

  const submit = () => {
    const t = text.trim()
    if (t) onAdd(t)
    setText('')
    inputRef.current?.focus()
  }

  return (
    <div className={cn('flex flex-col min-h-0 rounded-2xl bg-surface-2/60 border border-line transition-colors', isOver && 'bg-surface-2')}>
      <div className="flex items-center gap-2 px-4 pt-3.5 pb-2.5">
        <span className={cn('size-2 rounded-full', stage.dot)} />
        <span className="text-[13px] font-semibold">{stage.label}</span>
        <span className="text-[12px] text-muted tabular">{ids.length}</span>
        <div className="ml-auto flex items-center gap-0.5">
          {onClear && (
            <button onClick={onClear} title="Bitenleri temizle" className="size-7 grid place-items-center rounded-lg text-muted hover:text-bad hover:bg-bad-soft transition-colors">
              <Trash2 size={14} />
            </button>
          )}
          <button
            onClick={() => setAdding(true)}
            title="Kart ekle"
            className="size-7 grid place-items-center rounded-lg text-muted hover:text-fg hover:bg-surface transition-colors"
          >
            <Plus size={15} />
          </button>
        </div>
      </div>

      <div ref={setNodeRef} className="flex-1 min-h-0 overflow-y-auto px-2.5 pb-2.5">
        <SortableContext items={ids} strategy={verticalListSortingStrategy}>
          <div className="space-y-2 min-h-10">
            {ids.map((id) =>
              byId[id] ? (
                <SortableCard key={id} task={byId[id]} done={stage.id === 'done'} onEdit={onEdit} onDelete={onDelete} />
              ) : null,
            )}
          </div>
        </SortableContext>

        <AnimatePresence initial={false}>
          {adding ? (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-2 rounded-xl bg-surface border border-accent/50 ring-3 ring-accent/10 p-2"
            >
              <textarea
                ref={inputRef}
                rows={2}
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    submit()
                  }
                  if (e.key === 'Escape') {
                    setAdding(false)
                    setText('')
                  }
                }}
                placeholder="Ne yapılacak? (Enter ile ekle)"
                className="w-full resize-none bg-transparent outline-none text-[13.5px] leading-snug px-1 placeholder:text-muted/70"
              />
              <div className="flex items-center gap-1.5 mt-1">
                <button onClick={submit} className="h-7 px-3 rounded-lg bg-accent text-accent-fg text-[12px] font-medium hover:brightness-110">
                  Ekle
                </button>
                <button
                  onClick={() => {
                    setAdding(false)
                    setText('')
                  }}
                  aria-label="Vazgeç"
                  className="size-7 grid place-items-center rounded-lg text-muted hover:text-fg hover:bg-surface-2"
                >
                  <X size={14} />
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.button
              key="add"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onClick={() => setAdding(true)}
              className="mt-2 w-full h-9 flex items-center gap-2 px-3 rounded-xl text-[12.5px] text-muted hover:text-fg hover:bg-surface/70 transition-colors"
            >
              <Plus size={14} /> Kart ekle
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

function SortableCard({ task, done, onEdit, onDelete }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id })
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState(task.title)

  const save = () => {
    const t = text.trim()
    if (t && t !== task.title) onEdit(task.id, t)
    else setText(task.title)
    setEditing(false)
  }

  if (editing) {
    return (
      <div className="rounded-xl bg-surface border border-accent/50 ring-3 ring-accent/10 p-2.5">
        <textarea
          autoFocus
          rows={Math.max(2, Math.ceil(text.length / 34))}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={save}
          onFocus={(e) => e.target.setSelectionRange(e.target.value.length, e.target.value.length)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              save()
            }
            if (e.key === 'Escape') {
              setText(task.title)
              setEditing(false)
            }
          }}
          className="w-full resize-none bg-transparent outline-none text-[13.5px] leading-snug"
        />
      </div>
    )
  }

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn('group relative touch-none', isDragging && 'opacity-40')}
      {...attributes}
      {...listeners}
      onDoubleClick={() => {
        setText(task.title)
        setEditing(true)
      }}
    >
      <CardBody title={task.title} done={done} />
      <div className="absolute top-1.5 right-1.5 opacity-0 group-hover:opacity-100 transition-opacity" onPointerDown={(e) => e.stopPropagation()}>
        <DeleteButton onConfirm={() => onDelete(task.id)} />
      </div>
    </div>
  )
}

function CardBody({ title, overlay, done }) {
  return (
    <div
      className={cn(
        'rounded-xl bg-surface border border-line px-3.5 py-3 pr-9 text-[13.5px] leading-snug whitespace-pre-wrap break-words cursor-grab select-none',
        'shadow-card hover:border-surface-3 transition-[border-color,box-shadow]',
        done && 'text-muted line-through decoration-muted/50',
        overlay && 'cursor-grabbing shadow-pop rotate-[1.5deg] scale-[1.02] border-surface-3',
      )}
    >
      {title}
    </div>
  )
}
