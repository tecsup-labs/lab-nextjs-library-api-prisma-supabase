import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando la creación de datos semilla...');

  // Limpiar datos previos si lo deseamos (opcional, aquí no lo haremos para no borrar datos del usuario si probó algo)
  // await prisma.book.deleteMany();
  // await prisma.author.deleteMany();

  // Autor 1
  const a1 = await prisma.author.create({
    data: {
      name: 'Gabriel García Márquez',
      email: 'gabo@macondo.com',
      nationality: 'Colombiana',
      birthYear: 1927,
      bio: 'Escritor y periodista colombiano, exponente clave del realismo mágico. Ganador del Premio Nobel de Literatura en 1982.',
      books: {
        create: [
          { title: 'Cien años de soledad', description: 'La épica historia de la familia Buendía en el pueblo mítico de Macondo.', isbn: '978-0307474728', publishedYear: 1967, genre: 'Ficción', pages: 417 },
          { title: 'El amor en los tiempos del cólera', description: 'Una historia de amor no correspondido que sobrevive durante medio siglo.', isbn: '978-0307389732', publishedYear: 1985, genre: 'Romance', pages: 348 }
        ]
      }
    }
  });
  console.log(`✅ Creado autor: ${a1.name} con sus libros.`);

  // Autor 2
  const a2 = await prisma.author.create({
    data: {
      name: 'J.R.R. Tolkien',
      email: 'tolkien@middleearth.co.uk',
      nationality: 'Británica',
      birthYear: 1892,
      bio: 'Escritor, poeta y filólogo, conocido principalmente por ser el autor de obras clásicas de alta fantasía.',
      books: {
        create: [
          { title: 'El Señor de los Anillos: La Comunidad del Anillo', description: 'El inicio de un viaje épico para destruir el Anillo Único.', isbn: '978-0261102354', publishedYear: 1954, genre: 'Fantasía', pages: 423 },
          { title: 'El Hobbit', description: 'Las aventuras de Bilbo Bolsón.', isbn: '978-0261102217', publishedYear: 1937, genre: 'Fantasía', pages: 310 }
        ]
      }
    }
  });
  console.log(`✅ Creado autor: ${a2.name} con sus libros.`);

  // Autor 3
  const a3 = await prisma.author.create({
    data: {
      name: 'Agatha Christie',
      email: 'agatha@mystery.com',
      nationality: 'Británica',
      birthYear: 1890,
      bio: 'La "Reina del Crimen", famosa por sus novelas de misterio y la creación de los detectives Hércules Poirot y Miss Marple.',
      books: {
        create: [
          { title: 'Diez negritos', description: 'Diez extraños invitados a una isla que empiezan a ser asesinados uno por uno.', isbn: '978-0007136834', publishedYear: 1939, genre: 'Misterio', pages: 272 },
          { title: 'Asesinato en el Orient Express', description: 'Un asesinato en un famoso tren bloqueado por la nieve.', isbn: '978-0007119318', publishedYear: 1934, genre: 'Misterio', pages: 274 }
        ]
      }
    }
  });
  console.log(`✅ Creado autor: ${a3.name} con sus libros.`);

  // Autor 4
  const a4 = await prisma.author.create({
    data: {
      name: 'Isaac Asimov',
      email: 'isaac@foundation.org',
      nationality: 'Estadounidense',
      birthYear: 1920,
      bio: 'Bioquímico y uno de los más grandes autores de ciencia ficción, famoso por sus leyes de la robótica.',
      books: {
        create: [
          { title: 'Fundación', description: 'El inicio de la saga galáctica de la Fundación.', isbn: '978-0553293357', publishedYear: 1951, genre: 'Ciencia Ficción', pages: 296 },
          { title: 'Yo, Robot', description: 'Colección de relatos sobre el desarrollo de los robots positrónicos.', isbn: '978-0553294385', publishedYear: 1950, genre: 'Ciencia Ficción', pages: 224 }
        ]
      }
    }
  });
  console.log(`✅ Creado autor: ${a4.name} con sus libros.`);

  // Autor 5
  const a5 = await prisma.author.create({
    data: {
      name: 'Mario Vargas Llosa',
      email: 'mvl@letras.pe',
      nationality: 'Peruana',
      birthYear: 1936,
      bio: 'Uno de los más importantes novelistas y ensayistas contemporáneos, Premio Nobel de Literatura 2010.',
      books: {
        create: [
          { title: 'La ciudad y los perros', description: 'Retrato de la vida en el Colegio Militar Leoncio Prado.', isbn: '978-8420453002', publishedYear: 1963, genre: 'Ficción', pages: 448 },
          { title: 'La fiesta del Chivo', description: 'La historia de la dictadura de Rafael Trujillo en República Dominicana.', isbn: '978-8420441696', publishedYear: 2000, genre: 'Historia', pages: 528 }
        ]
      }
    }
  });
  console.log(`✅ Creado autor: ${a5.name} con sus libros.`);

  console.log('🚀 ¡Semilla de datos completada exitosamente!');
}

main()
  .catch((e) => {
    console.error('❌ Error inyectando datos:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
