'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

export type ClassPackage = {
  id: string
  name: string
  description: string
  price: number
  duration: string
  timing?: string | null
}

export function PackageList({ selectable = false }: { selectable?: boolean }) {
  const [packages, setPackages] = useState<ClassPackage[] | null>(null)

  useEffect(() => {
    fetch('/api/packages')
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((data: { packages: ClassPackage[] }) => setPackages(data.packages))
      .catch(() => setPackages([]))
  }, [])

  if (packages === null) {
    return (
      <div className="soft-panel animate-pulse text-sm text-[#66786e]">
        Loading available packages…
      </div>
    )
  }
  if (packages.length === 0) {
    return (
      <div className="soft-panel">
        <p className="eyebrow">Packages being prepared</p>
        <h3 className="mt-3 font-serif text-3xl text-[#284c3c]">Class details will appear here</h3>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-[#59655e]">
          The trainer has not published verified package names, timings, or prices yet. We do not
          invent these details. Please check back after the class schedule is confirmed.
        </p>
      </div>
    )
  }

  return (
    <div className="grid gap-5 md:grid-cols-2">
      {packages.map((item, index) => (
        <article key={item.id} className="package-card">
          <div className="flex items-start justify-between gap-4">
            <span className="grid size-9 place-items-center rounded-full bg-[#dce8dc] text-xs font-bold text-[#284c3c]">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span className="text-right text-sm font-semibold text-[#66786e]">{item.duration}</span>
          </div>
          <h3 className="mt-6 font-serif text-3xl text-[#284c3c]">{item.name}</h3>
          <p className="mt-3 text-sm leading-7 text-[#59655e]">{item.description}</p>
          {item.timing && (
            <p className="mt-4 text-sm font-semibold text-[#44564c]">{item.timing}</p>
          )}
          <div className="mt-7 flex items-end justify-between gap-4 border-t border-[#284c3c]/10 pt-5">
            <p>
              <span className="block text-xs text-[#718078]">Package fee</span>
              <strong className="font-serif text-3xl text-[#284c3c]">
                ₹{item.price.toLocaleString('en-IN')}
              </strong>
            </p>
            <Link
              href={`/register?package=${encodeURIComponent(item.id)}`}
              className="button button-primary !min-h-11"
            >
              {selectable ? 'Select' : 'Register'}
            </Link>
          </div>
        </article>
      ))}
    </div>
  )
}
