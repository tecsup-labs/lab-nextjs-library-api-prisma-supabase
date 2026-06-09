"use client"

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Plus, Eye, Trash2, ArrowRight, UserPlus, X, UserPen, LibraryBig, Users, BookOpen } from 'lucide-react'

export default function Dashboard() {
  const [authors, setAuthors] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  
  const [formData, setFormData] = useState({ name: '', email: '', bio: '', nationality: '', birthYear: '' })

  useEffect(() => {
    fetchAuthors()
  }, [])

  const fetchAuthors = async () => {
    try {
      const res = await fetch('/api/authors')
      if (res.ok) {
        const data = await res.json()
        setAuthors(data)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Seguro que deseas eliminar este autor?')) return
    try {
      const res = await fetch(`/api/authors/${id}`, { method: 'DELETE' })
      if (res.ok) {
        setAuthors(authors.filter(a => a.id !== id))
      }
    } catch (e) {
      console.error(e)
    }
  }

  const openEditModal = (author: any) => {
    setFormData({
      name: author.name,
      email: author.email,
      bio: author.bio || '',
      nationality: author.nationality || '',
      birthYear: author.birthYear || ''
    })
    setEditingId(author.id)
    setIsEditing(true)
    setShowModal(true)
  }

  const openCreateModal = () => {
    setFormData({ name: '', email: '', bio: '', nationality: '', birthYear: '' })
    setEditingId(null)
    setIsEditing(false)
    setShowModal(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const url = isEditing ? `/api/authors/${editingId}` : '/api/authors'
      const method = isEditing ? 'PUT' : 'POST'
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      if (res.ok) {
        setShowModal(false)
        fetchAuthors()
        setFormData({ name: '', email: '', bio: '', nationality: '', birthYear: '' })
      } else {
        const data = await res.json()
        alert(data.error || 'Error al guardar autor')
      }
    } catch (e) {
      console.error(e)
    }
  }

  // Cálculos de estadísticas generales
  const totalAuthors = authors.length
  const totalBooks = authors.reduce((acc, author) => acc + (author._count?.books || 0), 0)

  return (
    <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="glass-panel p-8 rounded-3xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-fuchsia-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
        <div className="relative z-10">
          <h1 className="text-4xl md:text-5xl font-black tracking-tight bg-gradient-to-r from-white via-white to-white/80 bg-clip-text text-transparent drop-shadow-sm flex items-center gap-4">
            <LibraryBig className="w-10 h-10 text-fuchsia-500" /> Directorio de Autores
          </h1>
          <p className="text-white/80 mt-2 text-lg font-light">Gestiona y descubre a las mentes brillantes de tu biblioteca.</p>
        </div>
        <button 
          onClick={openCreateModal}
          className="relative z-10 bg-white text-black hover:bg-slate-200 px-6 py-3 rounded-full font-bold transition-all transform hover:scale-105 shadow-[0_0_20px_rgba(255,255,255,0.3)] whitespace-nowrap flex items-center gap-2"
        >
          <UserPlus className="w-5 h-5" /> Nuevo Autor
        </button>
      </div>

      {!loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="glass-panel p-6 rounded-[2rem] flex items-center gap-6 relative overflow-hidden group">
            <div className="absolute -inset-2 bg-gradient-to-r from-fuchsia-500/0 via-fuchsia-500/10 to-fuchsia-500/0 translate-x-[-100%] group-hover:animate-[shimmer_2s_infinite]"></div>
            <div className="p-4 bg-fuchsia-500/10 rounded-2xl border border-fuchsia-500/20">
              <Users className="w-8 h-8 text-fuchsia-400" />
            </div>
            <div>
              <p className="text-sm font-bold text-white/50 uppercase tracking-widest">Total Autores</p>
              <p className="text-4xl font-black text-white">{totalAuthors}</p>
            </div>
          </div>
          <div className="glass-panel p-6 rounded-[2rem] flex items-center gap-6 relative overflow-hidden group">
            <div className="absolute -inset-2 bg-gradient-to-r from-blue-500/0 via-blue-500/10 to-blue-500/0 translate-x-[-100%] group-hover:animate-[shimmer_2s_infinite]"></div>
            <div className="p-4 bg-blue-500/10 rounded-2xl border border-blue-500/20">
              <BookOpen className="w-8 h-8 text-blue-400" />
            </div>
            <div>
              <p className="text-sm font-bold text-white/50 uppercase tracking-widest">Total Libros</p>
              <p className="text-4xl font-black text-white">{totalBooks}</p>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="glass-panel h-56 rounded-3xl animate-pulse bg-white/5 border border-white/10 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full animate-[shimmer_2s_infinite]"></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {authors.map((author, i) => (
            <div 
              key={author.id} 
              className="glass-panel gradient-border-mask p-6 rounded-3xl glow-effect group flex flex-col transition-all duration-300 hover:-translate-y-1 relative overflow-hidden"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-fuchsia-500/5 rounded-full blur-2xl transition-all group-hover:bg-fuchsia-500/20"></div>
              
              <div className="flex-1 relative z-10">
                <h3 className="text-2xl font-bold text-white tracking-tight">{author.name}</h3>
                <p className="text-sm text-white/70 mt-1 font-mono">{author.email}</p>
                
                <div className="mt-5 flex gap-2 flex-wrap">
                  {author.nationality && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-white/90 border border-white/10 backdrop-blur-md">
                      {author.nationality}
                    </span>
                  )}
                  {author.birthYear && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-white/90 border border-white/10 backdrop-blur-md">
                      {author.birthYear}
                    </span>
                  )}
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30 backdrop-blur-md">
                    {author._count?.books || 0} Libros
                  </span>
                </div>
              </div>
              
              <div className="mt-6 pt-5 border-t border-white/10 flex justify-between items-center relative z-10">
                <Link href={`/authors/${author.id}`} className="text-sm font-bold text-fuchsia-400 hover:text-fuchsia-300 transition-colors flex items-center gap-1.5 group/link bg-fuchsia-500/10 px-4 py-2 rounded-full hover:bg-fuchsia-500/20">
                  <Eye className="w-4 h-4" /> Ver Perfil 
                  <ArrowRight className="w-4 h-4 transform transition-transform group-hover/link:translate-x-1" />
                </Link>
                <div className="flex gap-2">
                  <button onClick={() => openEditModal(author)} className="text-sm font-medium text-white/60 hover:text-white transition-colors bg-white/5 p-2.5 rounded-full hover:bg-white/10" title="Editar autor">
                    <UserPen className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(author.id)} className="text-sm font-medium text-red-400 hover:text-red-300 transition-colors bg-red-400/10 p-2.5 rounded-full hover:bg-red-400/20" title="Eliminar autor">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xl" onClick={() => setShowModal(false)}></div>
          <div className="glass-panel relative rounded-[2rem] w-full max-w-md shadow-2xl overflow-hidden border border-white/10 animate-in zoom-in-95 duration-200">
            <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent pointer-events-none"></div>
            <div className="p-8 relative z-10">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold text-white tracking-tight flex items-center gap-2">
                  <UserPlus className="w-8 h-8 text-fuchsia-400" /> {isEditing ? 'Editar Autor' : 'Nuevo Autor'}
                </h2>
                <button onClick={() => setShowModal(false)} className="text-white/50 hover:text-white transition-colors bg-white/5 p-2 rounded-full hover:bg-white/10">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-white/80 uppercase tracking-wider">Nombre</label>
                  <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-3 bg-black/60 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/50 focus:border-fuchsia-500 transition-all" placeholder="Ej. Gabriel García Márquez" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-white/80 uppercase tracking-wider">Email</label>
                  <input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full px-4 py-3 bg-black/60 border border-white/20 rounded-xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/50 focus:border-fuchsia-500 transition-all" placeholder="gabo@literatura.com" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-white/80 uppercase tracking-wider">Nacionalidad</label>
                    <input type="text" value={formData.nationality} onChange={e => setFormData({...formData, nationality: e.target.value})} className="w-full px-4 py-3 bg-black/60 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-fuchsia-500/50 transition-all" placeholder="Colombiana" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-white/80 uppercase tracking-wider">Año Nac.</label>
                    <input type="number" value={formData.birthYear} onChange={e => setFormData({...formData, birthYear: e.target.value})} className="w-full px-4 py-3 bg-black/60 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-fuchsia-500/50 transition-all" placeholder="1927" />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-white/80 uppercase tracking-wider">Biografía</label>
                  <textarea rows={3} value={formData.bio} onChange={e => setFormData({...formData, bio: e.target.value})} className="w-full px-4 py-3 bg-black/60 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-fuchsia-500/50 transition-all resize-none" placeholder="Premio Nobel de Literatura..."></textarea>
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <button type="button" onClick={() => setShowModal(false)} className="px-5 py-2.5 text-sm font-bold text-white/90 hover:text-white hover:bg-white/10 rounded-full transition-all flex items-center gap-2">
                    Cancelar
                  </button>
                  <button type="submit" className="px-5 py-2.5 text-sm font-bold text-black bg-white hover:bg-slate-200 rounded-full transition-all shadow-[0_0_15px_rgba(255,255,255,0.2)] hover:scale-105 flex items-center gap-2">
                    <Plus className="w-4 h-4" /> {isEditing ? 'Guardar Cambios' : 'Crear Autor'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
