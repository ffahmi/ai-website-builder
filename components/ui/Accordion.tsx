import { useId } from "react";

export type AccordionEntry = {
  question: string;
  answer: string;
};

type AccordionProps = {
  items: AccordionEntry[];
  idPrefix: string;
};

export default function Accordion({ items, idPrefix }: AccordionProps) {
  const reactId = useId().replaceAll(":", "");

  return (
    <div className="divide-y divide-slate-200 border-y border-slate-200">
      {items.map((item, index) => {
        const answerId = `${idPrefix}-${reactId}-answer-${index}`;

        return (
          <details key={`${item.question}-${index}`} className="group py-1">
            <summary
              aria-controls={answerId}
              className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-4 text-left font-semibold text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-4 [&::-webkit-details-marker]:hidden"
            >
              <span>{item.question}</span>
              <span aria-hidden="true" className="text-xl text-slate-500 transition-transform group-open:rotate-45">+</span>
            </summary>
            <div id={answerId} className="max-w-3xl pb-5 pr-10 leading-7 text-slate-600">
              {item.answer}
            </div>
          </details>
        );
      })}
    </div>
  );
}
