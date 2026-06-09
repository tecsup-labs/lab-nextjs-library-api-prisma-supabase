"use client"

import { useState, useEffect } from 'react'
import { Plus, Trash2, BookPlus, X, PenLine } from 'lucide-react'

export default function BooksPage() {
  const [books, setBooks] = useState<any[]>([])
  const [authors, setAuthors] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  
  const [formData, setFormData] = useState({ title: '', description: '', isbn: '', publishedYear: '', genre: '', pages: '', authorId: '' })

  const [search, setSearch] = useState('')
  const [genreFilter, setGenreFilter] = useState('')
  const [authorNameFilter, setAuthorNameFilter] = useState('')
  const [sortBy, setSortBy] = useState('createdAt')
  const [order, setOrder] = useState('desc')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 })

  // debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBooks()
    }, 500)
    return () => clearTimeout(timer)
  }, [search, genreFilter, authorNameFilter, sortBy, order, page])

  useEffect(() => {
    fetchAuthors()
  }, [])

  const fetchAuthors = async () => {
    try {
      const res = await fetch('/api/authors')
      if (res.ok) setAuthors(await res.json())
    } catch (e) {
      console.error(e)
    }
  }

  const fetchBooks = async () => {
    setLoading(true)
    try {
      const query = new URLSearchParams({
        search,
        genre: genreFilter,
        authorName: authorNameFilter,
        sortBy,
        order,
        page: page.toString(),
        limit: '10'
      })
      const res = await fetch(`/api/books/search?${query}`)
      if (res.ok) {
        const data = await res.json()
        setBooks(data.data)
        setPagination(data.pagination)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Seguro que deseas eliminar este libro?')) return
    try {
      const res = await fetch(`/api/books/${id}`, { method: 'DELETE' })
      if (res.ok) fetchBooks()
    } catch (e) {
      console.error(e)
    }
  }

  const openEditModal = (book: any) => {
    setFormData({
      title: book.title,
      description: book.description || '',
      isbn: book.isbn || '',
      publishedYear: book.publishedYear ? book.publishedYear.toString() : '',
      genre: book.genre || '',
      pages: book.pages ? book.pages.toString() : '',
      authorId: book.authorId || ''
    })
    setEditingId(book.id)
    setIsEditing(true)
    setShowModal(true)
  }

  const openCreateModal = () => {
    setFormData({ title: '', description: '', isbn: '', publishedYear: '', genre: '', pages: '', authorId: '' })
    setEditingId(null)
    setIsEditing(false)
    setShowModal(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const url = isEditing ? `/api/books/${editingId}` : '/api/books'
      const method = isEditing ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      if (res.ok) {
        setShowModal(false)
        fetchBooks()
        setFormData({ title: '', description: '', isbn: '', publishedYear: '', genre: '', pages: '', authorId: '' })
      } else {
        const data = await res.json()
        alert(data.error || 'Error al guardar libro')
      }
    } catch (e) {
      console.error(e)
    }
  }

  const commonGenres = [
    "Ficción", "No Ficción", "Ciencia Ficción", "Fantasía", "Misterio", "Romance", 
    "Terror", "Biografía", "Historia", "Poesía", "Ensayo", "Aventura", "Clásico"
  ]

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-700">
      <div className="glass-panel p-8 rounded-3xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl -ml-16 -mt-16 pointer-events-none"></div>
        <div className="relative z-10">
          <h1 className="text-4xl md:text-5xl font-black tracking-tight bg-gradient-to-r from-white via-white to-white/80 bg-clip-text text-transparent drop-shadow-sm">Biblioteca</h1>
          <p className="text-white/80 mt-2 text-lg font-light">Explora la colección. Encontrados: <span className="font-bold text-white">{pagination.total}</span> libros</p>
        </div>
        <button 
          onClick={openCreateModal}
          className="relative z-10 bg-white text-black hover:bg-slate-200 px-6 py-3 rounded-full font-bold transition-all transform hover:scale-105 shadow-[0_0_20px_rgba(255,255,255,0.3)] whitespace-nowrap flex items-center gap-2"
        >
          <BookPlus className="w-5 h-5" /> Añadir Libro
        </button>
      </div>

      <div className="glass-panel p-6 rounded-[2rem] space-y-4 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input 
            type="text" 
            placeholder="Buscar por título..." 
            value={search}
            onChange={(e) => {setSearch(e.target.value); setPage(1);}}
            className="w-full px-5 py-3 bg-black/60 border border-white/20 rounded-2xl text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
          />
          <select 
            value={genreFilter}
            onChange={(e) => {setGenreFilter(e.target.value); setPage(1);}}
            className="w-full px-5 py-3 bg-black/60 border border-white/20 rounded-2xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all appearance-none cursor-pointer"
          >
            <option value="" className="bg-black">Todos los géneros</option>
            {commonGenres.map(g => <option key={g} value={g} className="bg-black">{g}</option>)}
          </select>
          <select 
            value={authorNameFilter}
            onChange={(e) => {setAuthorNameFilter(e.target.options[e.target.selectedIndex].text === 'Todos los autores' ? '' : e.target.options[e.target.selectedIndex].text); setPage(1);}}
            className="w-full px-5 py-3 bg-black/60 border border-white/20 rounded-2xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all appearance-none cursor-pointer"
          >
            <option value="" className="bg-black">Todos los autores</option>
            {authors.map(a => <option key={a.id} value={a.id} className="bg-black">{a.name}</option>)}
          </select>
          <div className="flex gap-3">
            <select 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-5 py-3 bg-black/60 border border-white/20 rounded-2xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all appearance-none cursor-pointer"
            >
              <option value="createdAt" className="bg-black text-white">Recientes</option>
              <option value="title" className="bg-black text-white">Título</option>
              <option value="publishedYear" className="bg-black text-white">Año Pub.</option>
            </select>
            <button 
              onClick={() => setOrder(order === 'asc' ? 'desc' : 'asc')}
              className="px-5 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-white transition-all flex-shrink-0 font-mono"
            >
              {order === 'asc' ? '↑' : '↓'}
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-24">
          <div className="relative w-16 h-16">
            <div className="absolute inset-0 rounded-full border-t-2 border-white animate-spin"></div>
            <div className="absolute inset-2 rounded-full border-t-2 border-blue-500 animate-spin animate-reverse"></div>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {books.map((book, i) => (
              <div 
                key={book.id} 
                className="glass-panel gradient-border-mask p-6 rounded-3xl group flex flex-col transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_10px_40px_-10px_rgba(59,130,246,0.3)] relative overflow-hidden"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl transition-all group-hover:bg-blue-500/20"></div>
                
                <div className="flex-1 relative z-10">
                  <h3 className="text-xl font-bold text-white tracking-tight leading-tight line-clamp-2">{book.title}</h3>
                  <p className="text-sm text-white/70 mt-1 font-medium">{book.author?.name || 'Desconocido'}</p>
                  
                  <div className="mt-4 flex gap-2 flex-wrap">
                    {book.genre && (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest bg-blue-500/20 text-blue-300 border border-blue-500/30">
                        {book.genre}
                      </span>
                    )}
                    {book.publishedYear && (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest bg-white/10 text-white/80 border border-white/10">
                        {book.publishedYear}
                      </span>
                    )}
                  </div>
                  {book.description && <p className="text-sm text-white/80 mt-4 line-clamp-3 leading-relaxed">{book.description}</p>}
                </div>
                
                <div className="mt-6 pt-4 border-t border-white/10 flex justify-end gap-2 relative z-10 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEditModal(book)} className="bg-blue-400/10 p-2.5 rounded-full hover:bg-blue-400/20 text-blue-400 hover:text-blue-300 transition-colors" title="Editar libro">
                    <PenLine className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(book.id)} className="bg-red-400/10 p-2.5 rounded-full hover:bg-red-400/20 text-red-400 hover:text-red-300 transition-colors" title="Eliminar libro">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
            {books.length === 0 && (
              <div className="col-span-full py-24 text-center">
                <p className="text-xl text-white/40 font-light">No se encontraron libros que coincidan con tu búsqueda.</p>
              </div>
            )}
          </div>
          
          {pagination.totalPages > 1 && (
            <div className="flex justify-center items-center gap-4 mt-12">
              <button 
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
                className="px-6 py-2.5 rounded-full glass-panel hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent transition-all text-sm font-bold text-white"
              >
                Anterior
              </button>
              <span className="px-4 py-2 text-white/60 text-sm font-medium">
                Página <span className="text-white font-bold">{page}</span> de {pagination.totalPages}
              </span>
              <button 
                disabled={page === pagination.totalPages}
                onClick={() => setPage(page + 1)}
                className="px-6 py-2.5 rounded-full glass-panel hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent transition-all text-sm font-bold text-white"
              >
                Siguiente
              </button>
            </div>
          )}
        </>
      )}

      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xl" onClick={() => setShowModal(false)}></div>
          <div className="glass-panel relative rounded-[2rem] w-full max-w-2xl shadow-2xl overflow-hidden border border-white/10 animate-in zoom-in-95 duration-200 max-h-[90vh] flex flex-col">
            <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent pointer-events-none"></div>
            
            <div className="p-8 relative z-10 overflow-y-auto custom-scrollbar">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-3xl font-bold text-white tracking-tight flex items-center gap-2">
                  <BookPlus className="w-8 h-8 text-blue-400" /> {isEditing ? 'Editar Libro' : 'Añadir Libro'}
                </h2>
                <button onClick={() => setShowModal(false)} className="text-white/50 hover:text-white transition-colors bg-white/5 p-2 rounded-full hover:bg-white/10">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-white/80 uppercase tracking-wider">Título</label>
                  <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full px-4 py-3 bg-black/60 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-white/80 uppercase tracking-wider">Autor</label>
                  <select required value={formData.authorId} onChange={e => setFormData({...formData, authorId: e.target.value})} className="w-full px-4 py-3 bg-black/60 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all appearance-none">
                    <option value="" className="bg-black">Selecciona un autor</option>
                    {authors.map(a => <option key={a.id} value={a.id} className="bg-black">{a.name}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-white/80 uppercase tracking-wider">Género</label>
                    <select value={formData.genre} onChange={e => setFormData({...formData, genre: e.target.value})} className="w-full px-4 py-3 bg-black/60 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all appearance-none cursor-pointer">
                      <option value="" className="bg-black">Selecciona un género...</option>
                      {commonGenres.map(g => <option key={g} value={g} className="bg-black">{g}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-white/80 uppercase tracking-wider">Páginas</label>
                    <input type="number" value={formData.pages} onChange={e => setFormData({...formData, pages: e.target.value})} className="w-full px-4 py-3 bg-black/60 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-white/80 uppercase tracking-wider">Año Publicación</label>
                    <input type="number" value={formData.publishedYear} onChange={e => setFormData({...formData, publishedYear: e.target.value})} className="w-full px-4 py-3 bg-black/60 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-white/80 uppercase tracking-wider">ISBN</label>
                    <input type="text" value={formData.isbn} onChange={e => setFormData({...formData, isbn: e.target.value})} className="w-full px-4 py-3 bg-black/60 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all" />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-white/80 uppercase tracking-wider">Descripción</label>
                  <textarea rows={4} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full px-4 py-3 bg-black/60 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all resize-none"></textarea>
                </div>
                
                <div className="flex justify-end gap-3 pt-6 mt-4 border-t border-white/10">
                  <button type="button" onClick={() => setShowModal(false)} className="px-5 py-2.5 text-sm font-bold text-white/90 hover:text-white hover:bg-white/10 rounded-full transition-all flex items-center gap-2">
                    Cancelar
                  </button>
                  <button type="submit" className="px-5 py-2.5 text-sm font-bold text-black bg-white hover:bg-slate-200 rounded-full transition-all shadow-[0_0_15px_rgba(255,255,255,0.2)] hover:scale-105 flex items-center gap-2">
                    <Plus className="w-4 h-4" /> {isEditing ? 'Guardar Cambios' : 'Guardar Libro'}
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
