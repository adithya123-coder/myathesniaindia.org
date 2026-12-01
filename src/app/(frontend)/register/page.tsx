import { RegistrationForm } from '@/components/RegistrationForm'

export default function RegisterPage() {
  return (
    <main className="bg-[#f8f7f2]">
      <section className="page-hero !pb-10">
        <div className="mx-auto max-w-[850px] px-5 text-center lg:px-8">
          <p className="eyebrow">Safe, simple registration</p>
          <h1 className="page-title mt-5">Begin with the information your safety depends on.</h1>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[#5b6861]">
            We collect only the details needed for enrollment, medical-suitability confirmation, and
            payment. We do not request prescriptions or medical reports.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-[850px] px-5 pb-20 lg:px-8">
        <RegistrationForm />
      </section>
    </main>
  )
}
