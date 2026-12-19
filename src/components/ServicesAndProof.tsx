import { CORE_SERVICES } from '../data/seedData';

interface ServicesAndProofProps {
  onRequestService: (serviceTitle: string) => void;
}

export function ServicesAndProof({ onRequestService }: ServicesAndProofProps) {
  return (
    <>
      {/* Services Section */}
      <section id="services" className="scroll-mt-16 border-b border-[#E2E6EC] bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h2 className="balance-text font-display text-3xl font-bold tracking-tight text-[#0B1018] sm:text-4xl">
                End-to-end LED display & advertising services.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                From booking ad airtime on our managed Nairobi billboards to
                importing, installing, and servicing your own indoor or outdoor
                LED screens.
              </p>
            </div>

            <div className="divide-y divide-[#E2E6EC] border-y border-[#E2E6EC] lg:col-span-8">
              {CORE_SERVICES.map((service) => (
                <div
                  key={service.index}
                  className="grid grid-cols-1 gap-4 py-6 sm:grid-cols-12 sm:items-start sm:py-7"
                >
                  <div className="font-mono text-sm font-semibold text-[#C99214] sm:col-span-1">
                    {service.index}
                  </div>
                  <div className="sm:col-span-8">
                    <h3 className="font-display text-xl font-semibold text-[#0B1018]">
                      {service.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {service.summary}
                    </p>
                    <p className="mt-3 text-xs font-medium text-slate-500">
                      {service.detail}
                    </p>
                  </div>
                  <div className="sm:col-span-3 sm:text-right">
                    <button
                      type="button"
                      onClick={() => onRequestService(service.title)}
                      className="inline-flex h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-md border border-[#E2E6EC] bg-white px-3.5 text-xs font-semibold text-[#0B1018] transition-colors hover:border-[#0284C7] hover:text-[#0369A1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7]"
                    >
                      Request Quote
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-[#E2E6EC] bg-[#F6F7F9] py-16 lg:py-20" aria-labelledby="approach-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0369A1]">A clear process</p>
              <h2 id="approach-heading" className="mt-3 balance-text font-display text-3xl font-bold tracking-tight text-[#0B1018] sm:text-4xl">
                From first conversation to a display that works.
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600">
                Every project starts with understanding the audience, location and technical requirements. We then shape a practical proposal around the brief.
              </p>
            </div>
            <div className="grid gap-6 sm:grid-cols-3 lg:col-span-7">
              {[
                { number: '01', title: 'Understand', body: 'Share your campaign goals, site details or display requirements.' },
                { number: '02', title: 'Plan', body: 'Review the recommended format, scope, schedule and quotation.' },
                { number: '03', title: 'Deliver', body: 'Coordinate the agreed campaign, supply, installation or support.' },
              ].map((step) => (
                <div key={step.number} className="border-t-2 border-[#E5B32E] pt-4">
                  <p className="font-mono text-xs font-semibold text-[#A8790D]">{step.number}</p>
                  <h3 className="mt-3 font-display text-lg font-semibold text-[#0B1018]">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Verified project portfolio — populated from approved company records later. */}
      <section id="campaigns" className="scroll-mt-16 border-b border-[#E2E6EC] bg-[#0B1018] py-16 text-white lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E5B32E]">Project portfolio</p>
            <h2 className="mt-3 balance-text font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Real installations. Verified results.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-300">
              We are preparing this portfolio with approved installation photographs, project specifications and client-approved results. We do not publish placeholder projects or unverified performance figures.
            </p>
          </div>
          <div className="mt-9 flex flex-col items-start gap-4 rounded-lg border border-[#293445] bg-[#131B27] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              <h3 className="font-display text-lg font-semibold text-white">Planning an LED display project?</h3>
              <p className="mt-1 text-sm text-slate-300">Talk to our team about screen supply, installation or advertising.</p>
            </div>
            <button
              type="button"
              onClick={() => onRequestService('Installation & Setup')}
              className="inline-flex h-10 shrink-0 items-center justify-center rounded-md bg-[#E5B32E] px-5 text-sm font-semibold text-[#0B1018] transition-colors hover:bg-[#F0C54F]"
            >
              Discuss your project
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
