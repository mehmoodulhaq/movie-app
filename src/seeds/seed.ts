
import 'reflect-metadata';
import { AppDataSource, initializeDatabase } from '../lib/db'; // Adjust path if needed
import { Movie } from '../entities/Movie';
import { User } from '../entities/User';

const moviesData = [
  {
    title: "Inception",
    publishingYear: 2010,
    poster: "https://m.media-amazon.com/images/M/MV5BMjAxMzY3NjcxNF5BMl5BanBnXkFtZTcwNTI5OTM0Mw@@._V1_SX300.jpg"
  },
  {
    title: "The Shawshank Redemption",
    publishingYear: 1994,
    poster: "https://m.media-amazon.com/images/M/MV5BNDE3ODcxYzMtY2YzZC00NmNlLWJiNDMtZDViZWM2MzIxZDYwXkEyXkFqcGdeQXVyNjAwNDUxODI@._V1_SX300.jpg"
  },
  {
    title: "The Godfather",
    publishingYear: 1972,
    poster: "https://m.media-amazon.com/images/M/MV5BM2MyNjYxNmUtYTAwNi00MTYxLWJmNWYtYzZlODY3ZTk3OTFlXkEyXkFqcGdeQXVyNzkwMjQ5NzM@._V1_SX300.jpg"
  },
  {
    title: "The Dark Knight",
    publishingYear: 2008,
    poster: "https://m.media-amazon.com/images/M/MV5BMTMxNTMwODM0NF5BMl5BanBnXkFtZTcwODAyMTk2Mw@@._V1_SX300.jpg"
  },
  {
    title: "12 Angry Men",
    publishingYear: 1957,
    poster: "https://m.media-amazon.com/images/M/MV5BMWU4N2FjNzYtNjgkNi00NzliLWIyNjgtNgY4ZmE3YzBmNTUzXkEyXkFqcGdeQXVyMTQxNzMzNDI@._V1_SX300.jpg"
  },
  {
    title: "Schindler's List",
    publishingYear: 1993,
    poster: "https://m.media-amazon.com/images/M/MV5BNDE4OTMxMTctNmRhYy00NWE2LTg3YzItYTk3M2UwOTU5Njg4XkEyXkFqcGdeQXVyNjU0OTQ0OTY@._V1_SX300.jpg"
  },
  {
    title: "Pulp Fiction",
    publishingYear: 1994,
    poster: "https://m.media-amazon.com/images/M/MV5BNGNhMDIzZTUtNTBlZi00MTRlLWFjM2ItYzViMjE3YzI5MjljXkEyXkFqcGdeQXVyNzkwMjQ5NzM@._V1_SX300.jpg"
  },
  {
    title: "The Lord of the Rings: The Return of the King",
    publishingYear: 2003,
    poster: "https://m.media-amazon.com/images/M/MV5BNzA5ZDNlZKKtMTc2ZS00NjRpLFljY2YtZGE2YTE1ZjkxCnBmA_V1_SX300.jpg"
  },
  {
    title: "The Good, the Bad and the Ugly",
    publishingYear: 1966,
    poster: "https://m.media-amazon.com/images/M/MV5BOTQ5NDI3MTI4MF5BMl5BanBnXkFtZTgwNDQ4ODE5MDE@._V1_SX300.jpg"
  },
  {
    title: "Fight Club",
    publishingYear: 1999,
    poster: "https://m.media-amazon.com/images/M/MV5BMmEzNTkxMjAtZTc4Yi00ZWMwLWJlY2ItMGRlYjQ5YWE5ZTgwXkEyXkFqcGdeQXVyNzkwMjQ5NzM@._V1_SX300.jpg"
  },
  {
    title: "Forrest Gump",
    publishingYear: 1994,
    poster: "https://m.media-amazon.com/images/M/MV5BNWIwODRlZTUtY2U3ZS00Yzg1LWJhNzYtMmZiYmEyNmU1NjMzXkEyXkFqcGdeQXVyMTQxNzMzNDI@._V1_SX300.jpg"
  },
  {
    title: "Inception",
    publishingYear: 2010,
    poster: "https://m.media-amazon.com/images/M/MV5BMjAxMzY3NjcxNF5BMl5BanBnXkFtZTcwNTI5OTM0Mw@@._V1_SX300.jpg"
  },
  {
    title: "The Lord of the Rings: The Fellowship of the Ring",
    publishingYear: 2001,
    poster: "https://m.media-amazon.com/images/M/MV5BN2EyZjM3NzUtNWUzMi00MTgxLWI0NTYtMzI5NzA3ZmNlNTtnXkEyXkFqcGdeQXVyNjU0OTQ0OTY@._V1_SX300.jpg"
  },
  {
    title: "Star Wars: Episode V - The Empire Strikes Back",
    publishingYear: 1980,
    poster: "https://m.media-amazon.com/images/M/MV5BYmU1NDRjNDT1M2UwZC00ZmE5LTM3NzctNDM0Zjk5ZTS2ZmRjXkEyXkFqcGdeQXVyMTMxODk2OTU@._V1_SX300.jpg"
  },
  {
    title: "The Matrix",
    publishingYear: 1999,
    poster: "https://m.media-amazon.com/images/M/MV5BNzQzOTk3OTAtNDQ0Zi00ZTVkLWI0MTEtMDllZjNkYzNjNTc4L2ltYWdlXkEyXkFqcGdeQXVyNjU0OTQ0OTY@._V1_SX300.jpg"
  },
  {
    title: "Goodfellas",
    publishingYear: 1990,
    poster: "https://m.media-amazon.com/images/M/MV5BY2NkZjEzMDgtN2RjYy00YzM1LWI4ZmQtMjIwYjFjNmI3ZGEwXkEyXkFqcGdeQXVyNzkwMjQ5NzM@._V1_SX300.jpg"
  },
  {
    title: "One Flew Over the Cuckoo's Nest",
    publishingYear: 1975,
    poster: "https://m.media-amazon.com/images/M/MV5BZjA0OWVhOTAtYWQxNi00YzNhLWI4ZGItYzhkZWU1ZMgxYTM5XkEyXkFqcGdeQXVyNzkwMjQ5NzM@._V1_SX300.jpg"
  },
  {
    title: "Seven",
    publishingYear: 1995,
    poster: "https://m.media-amazon.com/images/M/MV5BOTUwODM5MTctZjM5My00ZmYzLTg2NDEtMzY0MDE1NmQ5YzAwXkEyXkFqcGdeQXVyNzkwMjQ5NzM@._V1_SX300.jpg"
  },
  {
    title: "Seven Samurai",
    publishingYear: 1954,
    poster: "https://m.media-amazon.com/images/M/MV5BMCkwYjZlMjEtZWE5My00M2E5LTk2NzEtOTg4OWJlMkw2YzQ0XkEyXkFqcGdeQXVyMTQxNzMzNDI@._V1_SX300.jpg"
  },
  {
    title: "City of God",
    publishingYear: 2002,
    poster: "https://m.media-amazon.com/images/M/MV5BMGU5Y2FjZWQtY2Q5OS00ZDMyLTg0ZmUtZDlhMzBhYzMzYzk4XkEyXkFqcGdeQXVyNzkwMjQ5NzM@._V1_SX300.jpg"
  }
];

async function seed() {
  await initializeDatabase();
  console.log("Database initialized.");

  const userRepo = AppDataSource.getRepository(User);
  const movieRepo = AppDataSource.getRepository(Movie);

  // Find first user
  const user = await userRepo.findOne({ where: {} });

  if (!user) {
    console.error("No user found. Please sign up first.");
    process.exit(1);
  }

  console.log(`Seeding movies for user: ${user.name} (${user.email})`);

  for (const movieData of moviesData) {
    const movie = new Movie();
    movie.title = movieData.title;
    movie.publishingYear = new Date(`${movieData.publishingYear}-01-01T00:00:00Z`);
    movie.poster = movieData.poster;
    movie.user = user;

    await movieRepo.save(movie);
  }

  console.log("✅ Seeding complete!");
  process.exit(0);
}

seed().catch((error) => {
  console.error("Seeding failed:", error);
  process.exit(1);
});
