import ContactForm from './ContactForm'

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-xl px-4 sm:px-6 py-16">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-navy-900 mb-2">Contact</h1>
        <p className="text-slate-500">
          {/* PLACEHOLDER — update with the right contact prompt */}
          Have a question about the programme, or want to get involved as a guest speaker?
          Drop us a message and we&apos;ll get back to you.
        </p>
      </div>
      <ContactForm />
    </div>
  )
}
