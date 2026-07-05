import { Card } from '@/components/ui/Card'

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16">
      <h1 className="text-3xl font-bold text-navy-900 mb-8">About</h1>
      <Card className="mb-6">
        <h2 className="text-lg font-semibold text-navy-900 mb-2">The Programme</h2>
        <p className="text-slate-600">
          {/* Placeholder — update with real copy for Phase 2 */}
          The EMIS Entrepreneurship CAS activity is a student-led initiative at the European
          International Middle School. Participants develop entrepreneurial thinking, practise
          pitching ideas, and work through the full lifecycle of an early-stage project.
        </p>
      </Card>
      <Card>
        <h2 className="text-lg font-semibold text-navy-900 mb-2">CAS Context</h2>
        <p className="text-slate-600">
          {/* Placeholder — update with real copy for Phase 2 */}
          This activity satisfies the Creativity, Activity, and Service requirements of the IB
          CAS programme. Real copy goes here once the team confirms the details they want visible
          to guests and future participants.
        </p>
      </Card>
    </div>
  )
}
