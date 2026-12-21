import { Injectable, OnApplicationBootstrap } from "@nestjs/common";
import { DataSource } from "typeorm";
import { catalogCopy, type ServiceCopy } from "./catalog-copy";
import type { ServiceBlockDto, ServicePageDto } from "./dto/service.dto";
import { Service, ServiceStatus } from "./entities/service.entity";

function matches(item: ServiceBlockDto, expected: ServiceBlockDto) {
  return (
    item.title.trim() === expected.title && item.text.trim() === expected.text
  );
}

// Change only the reviewed version of each block. A subsequent edit or removal
// is authoritative, including an explicit empty stage list or a disabled diagram.
export function planServiceCopy(
  service: Pick<Service, "details" | "description" | "pageContent">,
  copy: ServiceCopy,
) {
  const page = service.pageContent;
  if (!page || page.presentation !== undefined) return;
  const { expected } = copy;
  // The live catalog has no legacy IDs. Match a reviewed block as well
  // as the slug so a different service reusing the URL stays untouched.
  if (
    !page.faq.some((q) => matches(q, expected.faq)) &&
    !page.sections.some((section) => matches(section, expected.section))
  )
    return;
  const presentation = structuredClone(copy.presentation);
  if (
    expected.description &&
    service.description.trim() !== expected.description
  ) {
    presentation.heading = "";
    presentation.intro = "";
    presentation.snippet = "";
  }
  const customSteps = page.steps
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  if (
    customSteps.length &&
    customSteps.join("\n") !==
      [
        "Обсудим задачу и адрес",
        "Согласуем объём работ и смету",
        "Выполним монтаж и проверим результат",
      ].join("\n")
  )
    presentation.stages = [];
  const keep = page.faq.filter((q) => !matches(q, expected.faq));
  const faq = [
    ...keep,
    ...copy.faq.filter(
      (q) => !keep.some((existing) => existing.title.trim() === q.title),
    ),
  ].slice(0, 8);
  const pageContent: ServicePageDto = {
    ...page,
    presentation,
    faq,
    sections: page.sections.filter(
      (section) => !matches(section, expected.section),
    ),
    ctaText: page.ctaText.trim() === expected.cta ? copy.cta : page.ctaText,
  };
  const details =
    service.details?.trim() === expected.details
      ? copy.details
      : service.details;
  return { pageContent, details };
}

@Injectable()
export class CatalogInitializer implements OnApplicationBootstrap {
  constructor(private readonly db: DataSource) {}
  async onApplicationBootstrap() {
    await this.db.transaction(async (manager) => {
      const repository = manager.getRepository(Service);
      const rows = await repository
        .createQueryBuilder("s")
        .where("s.slug IN (:...slugs)", {
          slugs: catalogCopy.map((c) => c.slug),
        })
        .andWhere("s.status = :status", { status: ServiceStatus.PUBLISHED })
        .andWhere(
          "s.pageContent IS NOT NULL AND (s.pageContent -> 'presentation') IS NULL",
        )
        .orderBy("s.id", "ASC")
        .setLock("pessimistic_write")
        .getMany();
      for (const row of rows) {
        const copy = catalogCopy.find((c) => c.slug === row.slug);
        if (!copy) continue;
        const patch = planServiceCopy(row, copy);
        if (patch) await repository.update(row.id, patch);
      }
    });
  }
}
