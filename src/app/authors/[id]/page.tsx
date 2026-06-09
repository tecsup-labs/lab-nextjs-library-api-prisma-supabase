"use client"

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, UserPen, X, Save, ArrowRight, LibraryBig, BookPlus, Plus } from 'lucide-react'

export default function AuthorDetail() {
  const params = useParams()
  const id = params.id as string

  const [author, setAuthor] = useState<any>(null)
  const [stats, setStats] = useState<any>(null)
  const [books, setBooks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [showBookModal, setShowBookModal] = useState(false)
  const [formData, setFormData] = useState({ name: '', email: '', bio: '', nationality: '', birthYear: '' })
  const [bookData, setBookData] = useState({ title: '', description: '', isbn: '', publishedYear: '', genre: '', pages: '' })

  const commonGenres = [
    "Ficción", "No Ficción", "Ciencia Ficción", "Fantasía", "Misterio", "Romance", 
    "Terror", "Biografía", "Historia", "Poesía", "Ensayo", "Aventura", "Clásico"
  ]

  useEffect(() => {
    if (id) {
      fetchAuthorDetails()
    }
  }, [id])

  const fetchAuthorDetails = async () => {
    try {
      const [authorRes, statsRes, booksRes] = await Promise.all([
        fetch(`/api/authors/${id}`),
        fetch(`/api/authors/${id}/stats`),
        fetch(`/api/authors/${id}/books`)
      ])

      if (authorRes.ok) {
        const data = await authorRes.json()
        setAuthor(data)
        setFormData({
          name: data.name,
          email: data.email,
          bio: data.bio || '',
          nationality: data.nationality || '',
          birthYear: data.birthYear || ''
        })
      }
      if (statsRes.ok) setStats(await statsRes.json())
      if (booksRes.ok) {
        const bd = await booksRes.json()
        setBooks(bd.books || [])
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch(`/api/authors/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      if (res.ok) {
        setIsEditing(false)
        fetchAuthorDetails()
      } else {
        const data = await res.json()
        alert(data.error || 'Error al actualizar autor')
      }
    } catch (e) {
      console.error(e)
    }
  }

  const handleCreateBook = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await fetch('/api/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...bookData, authorId: id })
      })
      if (res.ok) {
        setShowBookModal(false)
        fetchAuthorDetails()
        setBookData({ title: '', description: '', isbn: '', publishedYear: '', genre: '', pages: '' })
      } else {
        const data = await res.json()
        alert(data.error || 'Error al crear libro')
      }
    } catch (e) {
      console.error(e)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <div className="relative w-20 h-20">
          <div className="absolute inset-0 rounded-full border-t-2 border-white/20 animate-spin"></div>
          <div className="absolute inset-2 rounded-full border-t-2 border-fuchsia-500 animate-spin animate-reverse"></div>
        </div>
      </div>
    )
  }

  if (!author) {
    return <div className="text-center py-24 text-white/50 text-xl font-light">Autor no encontrado</div>
  }

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-700">
      <Link href="/" className="inline-flex items-center text-sm font-bold text-white/50 hover:text-white transition-colors group bg-white/5 px-4 py-2 rounded-full hover:bg-white/10">
        <ArrowLeft className="w-4 h-4 mr-2 transform transition-transform group-hover:-translate-x-1" /> 
        Volver a Autores
      </Link>
      
      <div className="glass-panel p-10 rounded-[2.5rem] relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-96 h-96 bg-fuchsia-500/20 rounded-full blur-[100px] -mr-32 -mt-32 transition-all duration-1000 group-hover:bg-fuchsia-500/30"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start gap-6">
          <div className="flex-1">
            <h1 className="text-5xl md:text-7xl font-black tracking-tighter bg-gradient-to-br from-white via-white to-white/70 bg-clip-text text-transparent drop-shadow-lg mb-4">{author.name}</h1>
            <div className="flex items-center gap-4 text-white/80 font-medium">
              <span className="bg-white/10 px-3 py-1 rounded-lg border border-white/20">{author.email}</span>
              {author.nationality && (
                <span className="bg-white/10 px-3 py-1 rounded-lg border border-white/20">{author.nationality}</span>
              )}
            </div>
          </div>
          <button 
            onClick={() => setIsEditing(!isEditing)}
            className={`px-6 py-3 rounded-full text-sm font-bold transition-all backdrop-blur-md flex items-center gap-2 ${
              isEditing 
                ? 'bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20'
                : 'bg-white/5 hover:bg-white/10 border border-white/10 text-white'
            }`}
          >
            {isEditing ? <X className="w-4 h-4" /> : <UserPen className="w-4 h-4" />}
            {isEditing ? 'Cancelar Edición' : 'Editar Perfil'}
          </button>
        </div>

        {isEditing ? (
          <form onSubmit={handleUpdate} className="mt-12 space-y-6 bg-black/60 p-8 rounded-3xl border border-white/20 relative z-10 animate-in slide-in-from-top-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-white/80 uppercase tracking-wider">Nombre</label>
                <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-fuchsia-500/50 transition-all" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-white/80 uppercase tracking-wider">Email</label>
                <input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-fuchsia-500/50 transition-all" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-white/80 uppercase tracking-wider">Nacionalidad</label>
                <input type="text" value={formData.nationality} onChange={e => setFormData({...formData, nationality: e.target.value})} className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-fuchsia-500/50 transition-all" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-white/80 uppercase tracking-wider">Año Nac.</label>
                <input type="number" value={formData.birthYear} onChange={e => setFormData({...formData, birthYear: e.target.value})} className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-fuchsia-500/50 transition-all" />
              </div>
              <div className="col-span-1 md:col-span-2 space-y-1">
                <label className="text-xs font-semibold text-white/80 uppercase tracking-wider">Biografía</label>
                <textarea rows={4} value={formData.bio} onChange={e => setFormData({...formData, bio: e.target.value})} className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-fuchsia-500/50 transition-all resize-none"></textarea>
              </div>
            </div>
            <div className="flex justify-end pt-4">
              <button type="submit" className="px-6 py-3 text-sm font-bold text-black bg-white hover:bg-slate-200 rounded-full transition-all shadow-[0_0_15px_rgba(255,255,255,0.2)] hover:scale-105 flex items-center gap-2">
                <Save className="w-4 h-4" /> Guardar Cambios
              </button>
            </div>
          </form>
        ) : (
          author.bio && (
            <p className="mt-8 text-white max-w-4xl leading-relaxed text-lg lg:text-xl font-light relative z-10 border-l-2 border-fuchsia-500/50 pl-6">
              {author.bio}
            </p>
          )
        )}
      </div>

      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="glass-panel p-6 rounded-3xl relative overflow-hidden group">
            <div className="absolute -inset-2 bg-gradient-to-r from-blue-500/0 via-blue-500/10 to-blue-500/0 translate-x-[-100%] group-hover:animate-[shimmer_2s_infinite]"></div>
            <p className="text-sm font-bold text-white/40 uppercase tracking-widest">Total Libros</p>
            <p className="text-4xl font-black text-white mt-2">{stats.totalBooks}</p>
          </div>
          <div className="glass-panel p-6 rounded-3xl relative overflow-hidden group">
            <div className="absolute -inset-2 bg-gradient-to-r from-fuchsia-500/0 via-fuchsia-500/10 to-fuchsia-500/0 translate-x-[-100%] group-hover:animate-[shimmer_2s_infinite]"></div>
            <p className="text-sm font-bold text-white/40 uppercase tracking-widest">Prom. Páginas</p>
            <p className="text-4xl font-black text-white mt-2">{stats.averagePages}</p>
          </div>
          <div className="glass-panel p-6 rounded-3xl relative overflow-hidden group">
            <div className="absolute -inset-2 bg-gradient-to-r from-emerald-500/0 via-emerald-500/10 to-emerald-500/0 translate-x-[-100%] group-hover:animate-[shimmer_2s_infinite]"></div>
            <p className="text-sm font-bold text-white/40 uppercase tracking-widest">Período</p>
            <p className="text-2xl font-bold text-white mt-3">
              {stats.firstPublicationYear || '-'} <span className="text-white/30">→</span> {stats.lastPublicationYear || '-'}
            </p>
          </div>
          <div className="glass-panel p-6 rounded-3xl relative overflow-hidden group">
            <p className="text-sm font-bold text-white/40 uppercase tracking-widest">Géneros</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {stats.uniqueGenres.slice(0, 3).map((g: string) => (
                <span key={g} className="inline-flex text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 bg-white/10 text-white/80 rounded-md border border-white/10">{g}</span>
              ))}
              {stats.uniqueGenres.length > 3 && <span className="text-xs text-white/30 font-bold">+{stats.uniqueGenres.length - 3}</span>}
            </div>
          </div>
        </div>
      )}

      <div className="pt-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 gap-4">
          <h2 className="text-3xl font-bold text-white tracking-tight flex items-center gap-2">
            <LibraryBig className="w-8 h-8 text-blue-400" /> Obras Publicadas
          </h2>
          <div className="flex gap-3">
            <button 
              onClick={() => setShowBookModal(true)}
              className="text-sm font-bold text-black bg-white px-4 py-2 rounded-full hover:bg-slate-200 transition-all flex items-center gap-2 transform hover:scale-105"
            >
              <BookPlus className="w-4 h-4" /> Nuevo Libro
            </button>
            <Link href="/books" className="text-sm font-bold text-fuchsia-400 hover:text-fuchsia-300 transition-colors flex items-center gap-1 group bg-fuchsia-500/10 px-4 py-2 rounded-full hover:bg-fuchsia-500/20">
              Ver catálogo 
              <ArrowRight className="w-4 h-4 ml-1 transform transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {books.map((book, i) => (
            <div 
              key={book.id} 
              className="glass-panel gradient-border-mask p-6 rounded-3xl group transition-all duration-300 hover:-translate-y-1 relative overflow-hidden"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <h3 className="text-xl font-bold text-white leading-tight line-clamp-2">{book.title}</h3>
              <div className="mt-4 flex gap-2 flex-wrap">
                {book.genre && (
                  <span className="inline-flex items-center px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30">
                    {book.genre}
                  </span>
                )}
                {book.publishedYear && (
                  <span className="inline-flex items-center px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest bg-white/10 text-white/80 border border-white/10">
                    {book.publishedYear}
                  </span>
                )}
              </div>
              {book.description && <p className="text-sm text-white/80 mt-4 line-clamp-3 leading-relaxed">{book.description}</p>}
            </div>
          ))}
          {books.length === 0 && (
            <div className="col-span-full py-16 text-center glass-panel rounded-3xl border-dashed border-white/20">
              <p className="text-white/40 text-lg">Este autor aún no tiene libros registrados.</p>
            </div>
          )}
        </div>
      </div>

      {showBookModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xl" onClick={() => setShowBookModal(false)}></div>
          <div className="glass-panel relative rounded-[2rem] w-full max-w-2xl shadow-2xl overflow-hidden border border-white/10 animate-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
            <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent pointer-events-none"></div>
            
            <div className="p-8 relative z-10 overflow-y-auto custom-scrollbar">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-3xl font-bold text-white tracking-tight flex items-center gap-2">
                  <BookPlus className="w-8 h-8 text-blue-400" /> Añadir Libro para {author.name}
                </h2>
                <button onClick={() => setShowBookModal(false)} className="text-white/50 hover:text-white transition-colors bg-white/5 p-2 rounded-full hover:bg-white/10">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleCreateBook} className="space-y-6">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-white/80 uppercase tracking-wider">Título</label>
                  <input required type="text" value={bookData.title} onChange={e => setBookData({...bookData, title: e.target.value})} className="w-full px-4 py-3 bg-black/60 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all" />
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-white/80 uppercase tracking-wider">Género</label>
                    <select value={bookData.genre} onChange={e => setBookData({...bookData, genre: e.target.value})} className="w-full px-4 py-3 bg-black/60 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all appearance-none cursor-pointer">
                      <option value="" className="bg-black">Selecciona un género...</option>
                      {commonGenres.map(g => <option key={g} value={g} className="bg-black">{g}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-white/80 uppercase tracking-wider">Páginas</label>
                    <input type="number" value={bookData.pages} onChange={e => setBookData({...bookData, pages: e.target.value})} className="w-full px-4 py-3 bg-black/60 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-white/80 uppercase tracking-wider">Año Publicación</label>
                    <input type="number" value={bookData.publishedYear} onChange={e => setBookData({...bookData, publishedYear: e.target.value})} className="w-full px-4 py-3 bg-black/60 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-white/80 uppercase tracking-wider">ISBN</label>
                    <input type="text" value={bookData.isbn} onChange={e => setBookData({...bookData, isbn: e.target.value})} className="w-full px-4 py-3 bg-black/60 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all" />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-white/80 uppercase tracking-wider">Descripción</label>
                  <textarea rows={4} value={bookData.description} onChange={e => setBookData({...bookData, description: e.target.value})} className="w-full px-4 py-3 bg-black/60 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all resize-none"></textarea>
                </div>
                
                <div className="flex justify-end gap-3 pt-6 mt-4 border-t border-white/10">
                  <button type="button" onClick={() => setShowBookModal(false)} className="px-5 py-2.5 text-sm font-bold text-white/90 hover:text-white hover:bg-white/10 rounded-full transition-all flex items-center gap-2">
                    Cancelar
                  </button>
                  <button type="submit" className="px-5 py-2.5 text-sm font-bold text-black bg-white hover:bg-slate-200 rounded-full transition-all shadow-[0_0_15px_rgba(255,255,255,0.2)] hover:scale-105 flex items-center gap-2">
                    <Plus className="w-4 h-4" /> Guardar Libro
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
