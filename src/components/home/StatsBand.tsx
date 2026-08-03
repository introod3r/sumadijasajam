import { Container } from "@/components/layout/Section";
import { statistics } from "@/data/site";

export function StatsBand() {
  return (
    <section className="bg-primary py-14 text-primary-foreground md:py-20">
      <Container>
        <p className="label-caps text-gold">Šumadija sajam u brojkama</p>
        <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-10 lg:grid-cols-4">
          {statistics.map((stat) => (
            <div key={stat.label} className="min-w-0 border-t border-primary-line pt-5">
              <dt className="sr-only">{stat.label}</dt>
              <dd className="font-display text-4xl font-bold tracking-tight text-gold md:text-5xl">
                {stat.value ?? "—"}
              </dd>
              <dd className="mt-3 text-sm text-primary-foreground/70">{stat.label}</dd>
              {stat.value === null ? (
                <dd className="label-caps mt-2 text-primary-foreground/40">Podatak u pripremi</dd>
              ) : null}
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
