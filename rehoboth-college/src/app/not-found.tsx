import Link from "next/link";

export default function NotFound() {
  return (
    <section className="bg-primary text-white">
      <div className="mx-auto max-w-site px-4 py-24 text-center sm:px-6">
        <p className="font-heading text-7xl font-bold text-secondary sm:text-8xl">
          404
        </p>
        <h1 className="mt-4 text-3xl font-bold sm:text-4xl">
          This page has wandered off
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-white/75">
          The page you are looking for does not exist or may have moved. Let us
          help you find your way back.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-secondary">
            Back to Home
          </Link>
          <Link
            href="/admissions"
            className="btn border-2 border-white/30 text-white hover:border-white"
          >
            Admissions
          </Link>
          <Link
            href="/contact"
            className="btn border-2 border-white/30 text-white hover:border-white"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </section>
  );
}
