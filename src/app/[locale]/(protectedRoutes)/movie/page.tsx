import MovieList from '@/app/[locale]/(protectedRoutes)/movie/MovieList';
import StoreInitializer from '@/components/StoreInitializer';
import EmptyMovie from '@/app/[locale]/(protectedRoutes)/movie/EmptyMovie';
import { fetchMoviesAction } from '@/lib/movies/actions';

export default async function MoviePage() {
  const { movies } = await fetchMoviesAction();

  if (!movies || movies.length === 0) {
    return <EmptyMovie />;
    // return <MovieList />;
  }

  return (
    <>
      <StoreInitializer movies={movies} />
      <MovieList />
    </>
  );
}