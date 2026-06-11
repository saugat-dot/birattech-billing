'use client'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Search, Users, Pencil, Trash2, Mail, Phone, Building2 } from 'lucide-react'
import { Client } from '@/types'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card } from '@/components/ui/Card'
import { Modal } from '@/components/ui/Modal'
import { toast } from '@/components/ui/Toaster'
import { v4 as uuidv4 } from 'uuid'
import { useForm } from 'react-hook-form'

function ClientForm({ client, onSave, onClose }: { client?: Client, onSave: (c: Client) => void, onClose: () => void }) {
  const { register, handleSubmit, formState: { errors } } = useForm<Client>({ defaultValues: client })

  const onSubmit = (data: Client) => {
    onSave({ ...data, id: client?.id || uuidv4(), createdAt: client?.createdAt || new Date().toISOString() })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">Full Name *</label>
          <Input {...register('name', { required: true })} placeholder="John Doe" />
          {errors.name && <p className="text-red-500 text-xs mt-1">Required</p>}
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">Company</label>
          <Input {...register('company')} placeholder="Company Name" />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">Email *</label>
          <Input type="email" {...register('email', { required: true })} placeholder="email@example.com" />
          {errors.email && <p className="text-red-500 text-xs mt-1">Required</p>}
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">Phone</label>
          <Input {...register('phone')} placeholder="+977 98XXXXXXXX" />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">Address</label>
          <Input {...register('address')} placeholder="Street address" />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">City</label>
          <Input {...register('city')} placeholder="Kathmandu" />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">Country</label>
          <Input {...register('country')} placeholder="Nepal" defaultValue="Nepal" />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">PAN/VAT No.</label>
          <Input {...register('panVat')} placeholder="PAN or VAT number" />
        </div>
      </div>
      <div className="flex gap-3 pt-2">
        <Button type="submit">{client ? 'Update Client' : 'Add Client'}</Button>
        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
      </div>
    </form>
  )
}

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState<{ open: boolean; client?: Client }>({ open: false })

  const load = async () => {
    const r = await fetch('/api/clients')
    setClients(await r.json())
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const filtered = clients.filter(c =>
    !search ||
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.company?.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase())
  )

  const handleSave = async (client: Client) => {
    const r = await fetch('/api/clients', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(client) })
    const saved = await r.json()
    setClients(prev => {
      const idx = prev.findIndex(c => c.id === saved.id)
      if (idx >= 0) { const next = [...prev]; next[idx] = saved; return next }
      return [saved, ...prev]
    })
    setModal({ open: false })
    toast(modal.client ? 'Client updated!' : 'Client added!')
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this client?')) return
    await fetch(`/api/clients/${id}`, { method: 'DELETE' })
    setClients(prev => prev.filter(c => c.id !== id))
    toast('Client deleted')
  }

  return (
    <div>
      <PageHeader
        title="Clients"
        subtitle={`${clients.length} clients in database`}
        actions={<Button onClick={() => setModal({ open: true })}><Plus className="w-4 h-4" /> Add Client</Button>}
      />
      <div className="p-8">
        <Card>
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input className="pl-9" placeholder="Search clients..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <span className="text-sm text-slate-400">{filtered.length} results</span>
          </div>

          {loading ? (
            <div className="p-8 grid grid-cols-3 gap-4">
              {[1,2,3,4,5,6].map(i => <div key={i} className="h-32 bg-slate-100 rounded-xl animate-pulse" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16">
              <Users className="w-12 h-12 text-slate-200 mx-auto mb-3" />
              <p className="text-slate-400">No clients yet</p>
              <Button size="sm" className="mt-4" onClick={() => setModal({ open: true })}><Plus className="w-4 h-4" /> Add Client</Button>
            </div>
          ) : (
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <AnimatePresence>
                {filtered.map((client, i) => (
                  <motion.div
                    key={client.id}
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ delay: i * 0.04 }}
                    className="bg-white border border-slate-200 rounded-xl p-4 hover:border-blue-300 hover:shadow-sm transition-all group"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-bold text-sm">
                        {client.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => setModal({ open: true, client })} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors">
                          <Pencil className="w-3.5 h-3.5 text-slate-400" />
                        </button>
                        <button onClick={() => handleDelete(client.id)} className="p-1.5 hover:bg-red-50 rounded-lg transition-colors">
                          <Trash2 className="w-3.5 h-3.5 text-red-400" />
                        </button>
                      </div>
                    </div>
                    <p className="font-semibold text-slate-900 text-sm">{client.name}</p>
                    {client.company && (
                      <div className="flex items-center gap-1 mt-0.5">
                        <Building2 className="w-3 h-3 text-slate-400" />
                        <p className="text-xs text-slate-500">{client.company}</p>
                      </div>
                    )}
                    <div className="mt-2 space-y-0.5">
                      {client.email && (
                        <div className="flex items-center gap-1.5">
                          <Mail className="w-3 h-3 text-slate-400" />
                          <p className="text-xs text-slate-500 truncate">{client.email}</p>
                        </div>
                      )}
                      {client.phone && (
                        <div className="flex items-center gap-1.5">
                          <Phone className="w-3 h-3 text-slate-400" />
                          <p className="text-xs text-slate-500">{client.phone}</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </Card>
      </div>

      <Modal open={modal.open} onClose={() => setModal({ open: false })} title={modal.client ? 'Edit Client' : 'Add Client'} size="lg">
        <ClientForm client={modal.client} onSave={handleSave} onClose={() => setModal({ open: false })} />
      </Modal>
    </div>
  )
}
