import { Card } from '@/components/ui/Card'

// Placeholder — real bios/photos go here in Phase 2
const leaders = [
  { name: 'Ram', role: 'Programme Lead', bio: 'Bio coming soon.' },
  { name: 'Kenzo', role: 'Programme Lead', bio: 'Bio coming soon.' },
]

export default function TeamPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16">
      <h1 className="text-3xl font-bold text-navy-900 mb-8">Meet the Team</h1>
      <div className="grid sm:grid-cols-2 gap-6">
        {leaders.map(person => (
          <Card key={person.name}>
            <div className="w-16 h-16 rounded-full bg-slate-200 mb-4" />
            <h2 className="font-semibold text-navy-900">{person.name}</h2>
            <p className="text-sm text-amber-600 mb-2">{person.role}</p>
            <p className="text-sm text-slate-600">{person.bio}</p>
          </Card>
        ))}
      </div>
      {/* Future: this list can be driven from the profiles table once admin management (Phase 4) is in place */}
    </div>
  )
}
