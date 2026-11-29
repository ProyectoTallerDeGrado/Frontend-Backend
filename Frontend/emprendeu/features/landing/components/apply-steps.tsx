import { APPLY_STEPS, CTA } from "../content";
import { Container, LandingButton, SectionHeading } from "./primitives";

/** «Cómo postular»: tres pasos (una secuencia real), en lista estática con el botón al lado del título. */
export function ApplySteps() {
  return (
    <section id="postular" aria-labelledby="postular-title" className="scroll-mt-20 bg-blue-50 py-24 sm:py-28">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading id="postular-title" className="max-w-[14ch]">
            Postular es sencillo.
          </SectionHeading>
          <LandingButton href="/apply" variant="primary">
            {CTA.apply}
          </LandingButton>
        </div>

        <ol className="mt-14 grid gap-px overflow-hidden rounded-2xl bg-border-strong md:grid-cols-3">
          {APPLY_STEPS.map((step, i) => (
            <li key={step.title} className="bg-card p-7">
              <span aria-hidden="true" className="font-heading text-sm font-semibold text-primary">
                Paso {i + 1}
              </span>
              <h3 className="mt-2 font-heading text-xl font-semibold tracking-[-.01em]">{step.title}</h3>
              <p className="mt-2 max-w-[34ch] text-[16px] leading-relaxed text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
