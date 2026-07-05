'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Database } from '@/types/supabase'
import Button from '@/components/ui/Button'

type ContactInsert = Database['public']['Tables']['contact_messages']['Insert']
import Input from '@/components/ui/Input'

type Status = 'idle' | 'submitting' | 'success' | 'error'

export default function ContactForm() {
  const [name, setName]       = useState('')
  const [email, setEmail]     = useState('')
  const [message, setMessage] = useState('')
  const [status, setStatus]   = useState<Status>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setStatus('submitting')
    setErrorMsg('')

    const supabase = createClient()
    const payload: ContactInsert = { name: name.trim(), email: email.trim(), message: message.trim() }
    const { error } = await supabase.from('contact_messages').insert(payload as never)

    if (error) {
      setErrorMsg('Something went wrong — please try again or email us directly.')
      setStatus('error')
      return
    }

    setStatus('success')
    setName('')
    setEmail('')
    setMessage('')
  }

  if (status === 'success') {
    return (
      <div className="rounded-xl bg-green-50 border border-green-200 p-8 text-center">
        <p className="text-lg font-semibold text-green-800 mb-1">Message sent!</p>
        <p className="text-green-700 text-sm">
          We&apos;ll get back to you as soon as possible. Thanks for reaching out.
        </p>
        <button
          onClick={() => setStatus('idle')}
          className="mt-4 text-sm text-green-700 underline underline-offset-2 hover:text-green-900"
        >
          Send another message
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <Input
        id="name"
        label="Your name"
        type="text"
        value={name}
        onChange={e => setName(e.target.value)}
        placeholder="Full name"
        required
        autoComplete="name"
      />
      <Input
        id="email"
        label="Email address"
        type="email"
        value={email}
        onChange={e => setEmail(e.target.value)}
        placeholder="you@example.com"
        required
        autoComplete="email"
      />
      <div className="flex flex-col gap-1">
        <label htmlFor="message" className="text-sm font-medium text-navy-800">
          Message
        </label>
        <textarea
          id="message"
          value={message}
          onChange={e => setMessage(e.target.value)}
          placeholder="What would you like to ask or share?"
          required
          rows={5}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-navy-900
                     placeholder:text-slate-400 transition-colors hover:border-slate-400
                     focus:outline-none focus:border-navy-600 focus:ring-2 focus:ring-navy-200
                     resize-y"
        />
      </div>

      {status === 'error' && (
        <p className="text-sm text-red-600">{errorMsg}</p>
      )}

      <Button
        type="submit"
        disabled={status === 'submitting'}
        className="w-full"
      >
        {status === 'submitting' ? 'Sending…' : 'Send message'}
      </Button>
    </form>
  )
}
