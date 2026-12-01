import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="grid min-h-[65vh] place-items-center bg-[#f8f7f2] px-5 py-20 text-center">
      <div>
        <p className="eyebrow">Page unavailable</p>
        <h1 className="mt-4 font-serif text-5xl text-[#284c3c]">We couldn’t find that page.</h1>
        <p className="mt-4 text-sm leading-7 text-[#5d6962]">
          A confirmation page is available only after a payment has been verified.
        </p>
        <Link href="/" className="button button-primary mt-7">
          Return home
        </Link>
      </div>
    </main>
  )
}
