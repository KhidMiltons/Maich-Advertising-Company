import { CORE_SERVICES, INSTALLATION_HIGHLIGHTS } from '../data/seedData';
import { SafeImage } from './SafeImage';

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

      {/* Installations & Proof Section */}
      <section id="campaigns" className="scroll-mt-16 border-b border-[#E2E6EC] bg-[#0B1018] py-16 text-white lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="balance-text font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Installed displays built for continuous daytime impact.
            </h2>
            <p className="mt-3 text-base text-slate-300">
              Outdoor monopoles, street-corner retail boards, and multi-screen
              indoor stage installations configured and supported by our team.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Lead wide showcase */}
            <article className="overflow-hidden rounded-lg border border-[#232D3D] bg-[#131B27] lg:col-span-7">
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#0E1522]">
                <SafeImage
                  src={INSTALLATION_HIGHLIGHTS[0].imageUrl}
                  alt={INSTALLATION_HIGHLIGHTS[0].imageAlt}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-6">
                <p className="text-xs text-[#E5B32E]">
                  {INSTALLATION_HIGHLIGHTS[0].category} · {INSTALLATION_HIGHLIGHTS[0].location}
                </p>
                <h3 className="mt-2 font-display text-2xl font-semibold text-white">
                  {INSTALLATION_HIGHLIGHTS[0].title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {INSTALLATION_HIGHLIGHTS[0].summary}
                </p>
                <p className="mt-4 font-mono text-xs text-sky-300 tabular-nums">
                  {INSTALLATION_HIGHLIGHTS[0].metric}
                </p>
              </div>
            </article>

            {/* Stacked secondary installations */}
            <div className="flex flex-col gap-6 lg:col-span-5">
              {INSTALLATION_HIGHLIGHTS.slice(1).map((item) => (
                <article
                  key={item.id}
                  className="flex flex-1 flex-col overflow-hidden rounded-lg border border-[#232D3D] bg-[#131B27]"
                >
                  <div className="aspect-[16/9] w-full overflow-hidden bg-[#0E1522]">
                    <SafeImage
                      src={item.imageUrl}
                      alt={item.imageAlt}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-xs text-[#E5B32E]">
                      {item.category} · {item.location}
                    </p>
                    <h3 className="mt-1.5 font-display text-lg font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-300">
                      {item.summary}
                    </p>
                    <p className="mt-auto pt-3 font-mono text-xs text-sky-300 tabular-nums">
                      {item.metric}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
