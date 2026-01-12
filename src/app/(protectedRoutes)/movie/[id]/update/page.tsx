import UpdateMovieForm from '@/components/UpdateMovieForm';

export default async function UpdateMoviePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    return <UpdateMovieForm movieId={id} />;
}
