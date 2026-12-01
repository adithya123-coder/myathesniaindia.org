import type { ReactNode } from 'react'

export function PolicyPage({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string
  title: string
  intro: string
  children: ReactNode
}) {
  return (
    <main>
      <section className="page-hero bg-[#dce8dc]">
        <div className="mx-auto max-w-[900px] px-5 text-center lg:px-8">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="page-title mt-5">{title}</h1>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[#5b6861]">{intro}</p>
        </div>
      </section>
      <article className="policy-content mx-auto max-w-[820px] px-5 py-14 lg:px-8 lg:py-20">
        {children}
      </article>
    </main>
  )
}
