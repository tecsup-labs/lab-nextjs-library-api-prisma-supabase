import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    
    const search = searchParams.get('search') || undefined
    const genre = searchParams.get('genre') || undefined
    const authorName = searchParams.get('authorName') || undefined
    const page = parseInt(searchParams.get('page') || '1')
    const limit = Math.min(parseInt(searchParams.get('limit') || '10'), 50)
    const sortBy = searchParams.get('sortBy') || 'createdAt'
    const order = searchParams.get('order') || 'desc'

    const skip = (page - 1) * limit

    const where: any = {}
    
    if (search) {
      where.title = { contains: search, mode: 'insensitive' }
    }
    
    if (genre) {
      where.genre = genre
    }
    
    if (authorName) {
      where.author = {
        name: { contains: authorName, mode: 'insensitive' }
      }
    }

    const [books, total] = await Promise.all([
      prisma.book.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          [sortBy]: order
        },
        include: {
          author: {
            select: { name: true }
          }
        }
      }),
      prisma.book.count({ where })
    ])

    return NextResponse.json({
      data: books,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Error al buscar libros' }, { status: 500 })
  }
}
