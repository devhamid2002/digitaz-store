import { ArrowRight } from "lucide-react";

import { Link } from "@/i18n/routing";

interface SectionHeaderAction {
  href: string;
  label: string;
}

interface SectionHeaderProps {
  id: string;
  title: string;
  action?: SectionHeaderAction;
}

export default function SectionHeader({
  id,
  title,
  action,
}: SectionHeaderProps) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <h2
          id={id}
          className="text-balance text-2xl font-bold text-gray-900 sm:text-3xl dark:text-gray-100"
        >
          {title}
        </h2>
      </div>

      {action && (
        <Link
          href={action.href}
          className="group inline-flex shrink-0 items-center gap-2 rounded-sm text-sm font-semibold text-brand transition-colors hover:text-brand-hover focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-4 focus-visible:outline-none dark:text-brand-ink dark:hover:text-brand-ink-soft dark:focus-visible:ring-offset-neutral-950"
        >
          {action.label}
          <ArrowRight
            aria-hidden="true"
            className="size-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
          />
        </Link>
      )}
    </div>
  );
}
