
import type { Metadata } from "next";
import { readCms } from "@/lib/cms";
import { site } from "@/data/site";
import { CertificatePreviewButton } from "@/components/ui/CertificatePreview";

export const metadata: Metadata = {
  title: "Legal & Documentation",
  description: `Public certificates, licenses and documentation from ${site.legalName}.`,
};

export default function LegalPage() {
  const { legalDocs } = readCms();

  const docs = legalDocs
    .filter((d) => d.published)
    .sort((a, b) => a.order - b.order);

  return (
    <div className="pt-28">
      <section className="container-page pb-12">
        <p className="eyebrow">Legal & Documentation</p>

        <h1 className="mt-4 max-w-3xl text-4xl md:text-6xl">
          Public certificates and company documents.
        </h1>

        <p className="mt-6 max-w-2xl text-lg text-ink-soft">
          Official documentation from {site.legalName}. Documents are
          published for transparency and may be viewed on this page.
        </p>
      </section>

      <section className="container-page pb-24">
        {docs.length === 0 ? (
          <p className="rounded-[1.4rem] border border-ink/10 bg-paper-2 p-10 text-ink-soft">
            No public documents are available yet.
          </p>
        ) : (
          <ul className="divide-y divide-ink/8 rounded-[1.4rem] border border-ink/8 bg-paper">
            {docs.map((doc) => {
              const isHeyzine = doc.fileUrl.startsWith(
                "https://heyzine.com/flip-book/"
              );

              return (
                <li
                  key={doc.id}
                  className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between md:gap-8"
                >
                  <div className="min-w-0">
                    <p className="text-[0.68rem] tracking-[0.18em] uppercase text-muted">
                      {doc.category}
                      {doc.year ? ` · ${doc.year}` : ""}
                    </p>

                    <h2 className="mt-2 font-serif text-2xl md:text-3xl">
                      {doc.title}
                    </h2>

                    {doc.description ? (
                      <p className="mt-2 max-w-2xl text-ink-soft">
                        {doc.description}
                      </p>
                    ) : null}

                    {doc.reference ? (
                      <p className="mt-2 text-sm text-muted">
                        {doc.reference}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2">
                    {isHeyzine ? (
                      <a
                        href={doc.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="magnetic btn-light focus-ring !py-2.5 !px-4 text-[0.72rem]"
                      >
                        View
                      </a>
                    ) : doc.fileUrl ? (
                      <CertificatePreviewButton
                        pdfUrl={doc.fileUrl}
                        title={doc.title}
                      />
                    ) : (
                      <span className="text-sm text-muted">
                        File pending
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
