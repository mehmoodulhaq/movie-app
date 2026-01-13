import EmptyMovie from "@/app/[locale]/(protectedRoutes)/movie/EmptyMovie";

export default function Loading() {
    return <EmptyMovie loading={true} />;
}
