// PLACEHOLDER COPY — every string in CONTENT can be replaced with real text
// without touching layout or component code.

const CONTENT = {
  intro: {
    heading: 'About the programme',
    body: `The EMIS Entrepreneurship CAS activity is a year-long, student-led initiative at the
European International Middle School. Around 65 participants work through the full lifecycle
of an early-stage idea — from problem identification all the way to a live pitch.`,
  },

  cas: {
    heading: 'CAS context',
    body: `This activity counts toward the IB CAS requirement and covers all three strands —
Creativity (idea development and prototyping), Activity (workshops and pitch preparation),
and Service (building something with real impact in mind). Participants log reflections and
submit project milestones through this portal.`,
  },

  journey: {
    heading: 'The journey',
    phases: [
      {
        label: 'Foundation',
        desc:  'Learn the fundamentals of entrepreneurial thinking: problem framing, customer empathy, and how to ask the right questions.',
      },
      {
        label: 'Ideation',
        desc:  'Develop your idea through structured exercises. Validate assumptions early — before you build anything.',
      },
      {
        label: 'Build & iterate',
        desc:  'Move from concept to something tangible. Guest speakers and peer feedback keep you honest.',
      },
      {
        label: 'Pitch day',
        desc:  'Present to a real panel. Walk away with feedback, a finished project, and proof you can ship.',
      },
    ],
  },
}

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16 flex flex-col gap-16">

      {/* Intro */}
      <section>
        <h1 className="text-3xl font-bold text-navy-900 mb-4">{CONTENT.intro.heading}</h1>
        <p className="text-slate-600 leading-relaxed text-lg">{CONTENT.intro.body}</p>
      </section>

      {/* CAS context */}
      <section className="bg-amber-50 border border-amber-200 rounded-2xl px-8 py-8">
        <h2 className="text-xl font-bold text-navy-900 mb-3">{CONTENT.cas.heading}</h2>
        <p className="text-slate-700 leading-relaxed">{CONTENT.cas.body}</p>
      </section>

      {/* Journey timeline */}
      <section>
        <h2 className="text-xl font-bold text-navy-900 mb-8">{CONTENT.journey.heading}</h2>
        <ol className="flex flex-col gap-0">
          {CONTENT.journey.phases.map((phase, i) => (
            <li key={phase.label} className="flex gap-6">
              {/* spine */}
              <div className="flex flex-col items-center">
                <div className="w-8 h-8 rounded-full bg-navy-900 text-white flex items-center justify-center text-xs font-bold shrink-0">
                  {i + 1}
                </div>
                {i < CONTENT.journey.phases.length - 1 && (
                  <div className="w-px flex-1 bg-slate-200 mt-2 mb-2" />
                )}
              </div>
              {/* content */}
              <div className="pb-10">
                <h3 className="font-semibold text-navy-900 mb-1">{phase.label}</h3>
                <p className="text-slate-600 text-sm leading-relaxed">{phase.desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

    </div>
  )
}
