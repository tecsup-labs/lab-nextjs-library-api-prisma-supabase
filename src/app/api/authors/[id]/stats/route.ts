import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    const author = await prisma.author.findUnique({
      where: { id },
      include: { books: true }
    })

    if (!author) {
      return NextResponse.json({ error: 'Autor no encontrado' }, { status: 404 })
    }

    const books = author.books

    if (books.length === 0) {
      return NextResponse.json({
        totalBooks: 0,
        firstPublicationYear: null,
        lastPublicationYear: null,
        averagePages: 0,
        uniqueGenres: [],
        longestBook: null,
        shortestBook: null
      })
    }

    const validYears = books.map(b => b.publishedYear).filter((y): y is number => y !== null)
    const firstYear = validYears.length > 0 ? Math.min(...validYears) : null
    const lastYear = validYears.length > 0 ? Math.max(...validYears) : null
    
    const validPages = books.map(b => b.pages).filter((p): p is number => p !== null)
    const avgPages = validPages.length > 0 ? Math.round(validPages.reduce((a, b) => a + b, 0) / validPages.length) : 0
    
    const genres = Array.from(new Set(books.map(b => b.genre).filter(Boolean)))
    
    const booksWithPages = books.filter(b => b.pages !== null)
    let longestBook = null
    let shortestBook = null
    
    if (booksWithPages.length > 0) {
      longestBook = booksWithPages.reduce((prev, current) => (prev.pages! > current.pages!) ? prev : current)
      shortestBook = booksWithPages.reduce((prev, current) => (prev.pages! < current.pages!) ? prev : current)
    }

    return NextResponse.json({
      totalBooks: books.length,
      firstPublicationYear: firstYear,
      lastPublicationYear: lastYear,
      averagePages: avgPages,
      uniqueGenres: genres,
      longestBook: longestBook ? { title: longestBook.title, pages: longestBook.pages } : null,
      shortestBook: shortestBook ? { title: shortestBook.title, pages: shortestBook.pages } : null
    })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Error al obtener estadísticas del autor' }, { status: 500 })
  }
}
