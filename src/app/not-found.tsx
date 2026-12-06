import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[70vh] flex-col justify-center pt-28">
      <p className="eyebrow">404</p>
      <h1 className="mt-4 text-5xl">This page is coming soon.</h1>
      <Link href="/" className="magnetic btn-dark mt-8 w-fit focus-ring">
        Return home
      </Link>
    </div>
  );
}
