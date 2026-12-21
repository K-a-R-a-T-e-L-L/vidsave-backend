import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";
import { catalogCopy } from "./catalog-copy";
import { diagramKeys } from "./diagram-keys";
import { planServiceCopy } from "./catalog-initializer";
import { ServicePageDto } from "./dto/service.dto";
function original(copy: (typeof catalogCopy)[number]) {
  return {
    description: copy.expected.description ?? "Услуга",
    details: copy.expected.details,
    pageContent: {
      sections: [copy.expected.section],
      faq: [copy.expected.faq],
      ctaLabel: "Заявка",
      ctaText: copy.expected.cta,
      steps: "",
      scope: "Объём работ",
      relatedIds: [],
      postIds: [],
    },
  };
}
const validatePage = (page: unknown) =>
  validate(plainToInstance(ServicePageDto, page), {
    whitelist: true,
    forbidNonWhitelisted: true,
  });
it("initializes each reviewed service once, with valid public text and a different diagram", async () => {
  const questions = new Set<string>();
  const keys = new Set<string>();
  expect(catalogCopy).toHaveLength(23);
  for (const copy of catalogCopy) {
    const service = original(copy);
    const patch = planServiceCopy(service, copy)!;
    const { pageContent } = patch;
    expect(await validatePage(pageContent)).toEqual([]);
    expect(pageContent.sections).toHaveLength(0);
    expect(pageContent.presentation?.stages).toHaveLength(4);
    expect(pageContent.ctaText).toBe(copy.cta);
    keys.add(pageContent.presentation!.diagram!.key);
    for (const q of pageContent.faq) questions.add(q.title);
    expect(
      planServiceCopy(
        {
          ...service,
          ...patch,
          pageContent: {
            ...pageContent,
            faq: [],
            presentation: {
              ...pageContent.presentation!,
              diagram: null,
              stages: [],
            },
          },
        },
        copy,
      ),
    ).toBeUndefined();
  }
  expect(questions.size).toBe(116);
  expect(keys).toEqual(new Set(diagramKeys));
});
it("preserves editor changes and unrecognized records", () => {
  const copy = catalogCopy[0];
  const service = original(copy);
  const edited = {
    ...service,
    details: "Изменено",
    pageContent: {
      ...service.pageContent,
      sections: [{ ...copy.expected.section, text: "Новый текст" }],
      faq: [{ ...copy.expected.faq, text: "Другой ответ" }],
      ctaText: "Заказать",
      steps: "Согласуем дату",
    },
  };
  expect(planServiceCopy(edited, copy)).toBeUndefined();
  const patch = planServiceCopy(
    {
      ...edited,
      pageContent: {
        ...edited.pageContent,
        sections: [copy.expected.section, ...edited.pageContent.sections],
      },
    },
    copy,
  )!;
  expect(patch.details).toBe(edited.details);
  expect(patch.pageContent.sections).toEqual(edited.pageContent.sections);
  expect(patch.pageContent.faq[0]).toEqual(edited.pageContent.faq[0]);
  expect(patch.pageContent.ctaText).toBe("Заказать");
  expect(patch.pageContent.presentation?.stages).toEqual([]);
  expect(
    planServiceCopy({ ...service, pageContent: null }, copy),
  ).toBeUndefined();
});
it("rejects unknown SVGs, empty labels, missing markers and unrelated properties", async () => {
  const copy = catalogCopy[0];
  const page = planServiceCopy(original(copy), copy)!.pageContent;
  const diagram = page.presentation!.diagram!;
  for (const patch of [
    { key: "../not-a-file.svg" },
    { image: "untrusted" },
    { points: diagram.points.slice(0, 3) },
    { points: diagram.points.map((p) => ({ ...p, label: " " })) },
  ]) {
    expect(
      (
        await validatePage({
          ...page,
          presentation: {
            ...page.presentation,
            diagram: { ...diagram, ...patch },
          },
        })
      ).length,
    ).toBeGreaterThan(0);
  }
});
