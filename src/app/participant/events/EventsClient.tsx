'use client'

import { useState } from 'react'
import { Event } from '@/types'
import EventCard from '@/components/shared/EventCard'
import Button from '@/components/ui/Button'

interface Props {
  upcoming: Event[]
  past:     Event[]
}

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

function CalendarView({ upcoming, past }: Props) {
  const today = new Date()
  const [cursor, setCursor] = useState({ year: today.getFullYear(), month: today.getMonth() })
  const allEvents = [...upcoming, ...past]

  const firstDay = new Date(cursor.year, cursor.month, 1).getDay()
  const daysInMonth = new Date(cursor.year, cursor.month + 1, 0).getDate()

  // Map day → events this month
  const byDay: Record<number, Event[]> = {}
  allEvents.forEach(ev => {
    const d = new Date(ev.event_date + 'T00:00:00')
    if (d.getFullYear() === cursor.year && d.getMonth() === cursor.month) {
      const day = d.getDate()
      if (!byDay[day]) byDay[day] = []
      byDay[day].push(ev)
    }
  })

  function prev() {
    setCursor(c => c.month === 0
      ? { year: c.year - 1, month: 11 }
      : { year: c.year, month: c.month - 1 })
  }
  function next() {
    setCursor(c => c.month === 11
      ? { year: c.year + 1, month: 0 }
      : { year: c.year, month: c.month + 1 })
  }

  const cells: (number | null)[] = [
    ...Array(firstDay === 0 ? 6 : firstDay - 1).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]

  const TYPE_COLOR: Record<string, string> = {
    workshop:      'bg-navy-400',
    guest_speaker: 'bg-green-400',
    deadline:      'bg-red-400',
    pitch_day:     'bg-amber-400',
    other:         'bg-slate-400',
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Nav */}
      <div className="flex items-center justify-between">
        <button onClick={prev} className="p-2 rounded-lg hover:bg-slate-100 text-slate-500">‹</button>
        <p className="font-semibold text-navy-900">{MONTHS[cursor.month]} {cursor.year}</p>
        <button onClick={next} className="p-2 rounded-lg hover:bg-slate-100 text-slate-500">›</button>
      </div>

      {/* Grid */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {/* Day headers */}
        <div className="grid grid-cols-7 border-b border-slate-100">
          {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d => (
            <div key={d} className="text-center text-xs font-semibold text-slate-400 py-2">{d}</div>
          ))}
        </div>
        {/* Cells */}
        <div className="grid grid-cols-7">
          {cells.map((day, idx) => {
            const isToday = day === today.getDate() && cursor.month === today.getMonth() && cursor.year === today.getFullYear()
            const dayEvents = day ? (byDay[day] ?? []) : []
            return (
              <div
                key={idx}
                className={`min-h-[64px] p-1.5 border-b border-r border-slate-100 ${!day ? 'bg-slate-50' : ''}`}
              >
                {day && (
                  <>
                    <span className={`text-xs font-medium block mb-1 w-5 h-5 flex items-center justify-center rounded-full ${
                      isToday ? 'bg-navy-900 text-white' : 'text-slate-600'
                    }`}>{day}</span>
                    <div className="flex flex-col gap-0.5">
                      {dayEvents.map(ev => (
                        <div
                          key={ev.id}
                          title={ev.title}
                          className={`${TYPE_COLOR[ev.event_type]} rounded text-white text-[10px] px-1 truncate`}
                        >
                          {ev.title}
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 text-xs text-slate-500">
        {Object.entries(TYPE_COLOR).map(([type, color]) => (
          <span key={type} className="flex items-center gap-1.5">
            <span className={`w-2.5 h-2.5 rounded-full ${color}`} />
            {type.replace('_', ' ')}
          </span>
        ))}
      </div>
    </div>
  )
}

export default function EventsClient({ upcoming, past }: Props) {
  const [view, setView]       = useState<'list' | 'calendar'>('list')
  const [showPast, setShowPast] = useState(false)

  return (
    <div className="flex flex-col gap-6">
      {/* View toggle */}
      <div className="flex gap-2">
        <Button
          variant={view === 'list' ? 'primary' : 'ghost'}
          size="sm"
          onClick={() => setView('list')}
        >
          List
        </Button>
        <Button
          variant={view === 'calendar' ? 'primary' : 'ghost'}
          size="sm"
          onClick={() => setView('calendar')}
        >
          Calendar
        </Button>
      </div>

      {view === 'calendar' ? (
        <CalendarView upcoming={upcoming} past={past} />
      ) : (
        <>
          {/* Upcoming */}
          <section>
            <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Upcoming</h2>
            {upcoming.length === 0 ? (
              <p className="text-sm text-slate-400">No upcoming events scheduled yet.</p>
            ) : (
              <div className="flex flex-col gap-4">
                {upcoming.map(ev => <EventCard key={ev.id} event={ev} />)}
              </div>
            )}
          </section>

          {/* Past */}
          {past.length > 0 && (
            <section>
              <button
                type="button"
                onClick={() => setShowPast(v => !v)}
                className="text-xs font-semibold text-slate-400 uppercase tracking-wider hover:text-slate-600 flex items-center gap-2"
              >
                Past events ({past.length})
                <span>{showPast ? '▲' : '▼'}</span>
              </button>
              {showPast && (
                <div className="flex flex-col gap-4 mt-4">
                  {past.map(ev => <EventCard key={ev.id} event={ev} past />)}
                </div>
              )}
            </section>
          )}
        </>
      )}
    </div>
  )
}
