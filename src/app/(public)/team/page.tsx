import Image from 'next/image'

// PLACEHOLDER — update name, role, bio, and photoUrl for each person.
// photoUrl: upload a headshot to /public/team/ and set the path here,
// or leave null to show the initials avatar.
// Future: this list can be driven from profiles where role = 'admin' once
// the admin management UI (Phase 4) is in place.
const LEADERS = [
  {
    name:     'Ram',
    initials: 'R',
    role:     'Programme Lead',
    bio:      'Bio coming soon — Ram will fill this in.',
    photoUrl: null as string | null,
  },
  {
    name:     'Kenzo',
    initials: 'K',
    role:     'Programme Lead',
    bio:      'Bio coming soon — Kenzo will fill this in.',
    photoUrl: null as string | null,
  },
]

export default function TeamPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16">
      <div className="mb-12">
        <h1 className="text-3xl font-bold text-navy-900 mb-3">Meet the team</h1>
        <p className="text-slate-600">
          The programme is run by EMIS students, for EMIS students.
          {/* PLACEHOLDER — swap with real intro sentence */}
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-8">
        {LEADERS.map(person => (
          <div key={person.name} className="flex flex-col gap-4">
            {/* Photo / avatar */}
            {person.photoUrl ? (
              <Image
                src={person.photoUrl}
                alt={person.name}
                width={96}
                height={96}
                className="w-24 h-24 rounded-2xl object-cover bg-slate-100"
              />
            ) : (
              <div className="w-24 h-24 rounded-2xl bg-navy-100 flex items-center justify-center text-3xl font-bold text-navy-700 select-none">
                {person.initials}
              </div>
            )}

            {/* Text */}
            <div>
              <h2 className="text-lg font-bold text-navy-900">{person.name}</h2>
              <p className="text-sm font-medium text-amber-600 mb-2">{person.role}</p>
              <p className="text-sm text-slate-600 leading-relaxed">{person.bio}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
