import Container from "@/components/ui/Container";

export type LegalSection = { title: string; blocks: (string | string[])[] };

type Props = { title: string; updated?: string; intro: string[]; sections: LegalSection[]; contactIntro: string };

export function LegalPage({ title, updated, intro, sections, contactIntro }: Props) {
  return (
    <Container className="py-12 sm:py-20">
      <article className="mx-auto max-w-[756px] leading-7 text-foreground">
        <h1 className="pb-8 font-heading text-3xl font-bold sm:pb-12 sm:text-4xl">{title}</h1>
        {updated && <p>Last Updated: {updated}</p>}
        {intro.map((text) => <p key={text} className="pt-3">{text}</p>)}

        {sections.map((section, i) => (
          <section key={section.title} className="pt-8">
            <h2 className="font-heading text-xl font-bold">{i + 1}. {section.title}</h2>
            {section.blocks.map((block, j) =>
              Array.isArray(block) ? (
                <ul key={j} className="list-disc pt-2 pl-5">
                  {block.map((item) => <li key={item}>{item}</li>)}
                </ul>
              ) : (
                <p key={j} className="pt-3">{block}</p>
              )
            )}
          </section>
        ))}

        <section className="pt-8">
          <h2 className="font-heading text-xl font-bold">{sections.length + 1}. Contact Information</h2>
          <p className="py-3">{contactIntro}</p>
          <p>Email: <a href="mailto:info@atmocode.com" className="underline">info@atmocode.com</a></p>
          <p>Website: <a href="https://atmocode.com" className="underline">https://atmocode.com</a></p>
          <p>Phone: <a href="tel:+911234567890" className="underline">+91 1234567890</a></p>
          <p>Address: Red Square Market, Hisar, Haryana, India</p>
        </section>
      </article>
    </Container>
  );
}
