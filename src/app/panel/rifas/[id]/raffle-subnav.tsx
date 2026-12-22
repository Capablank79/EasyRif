import Link from "next/link";

export type RaffleTab = "resumen" | "talonarios" | "responsables" | "ventas" | "sorteos";

export function RaffleSubnav({
  raffleId,
  orgId,
  active,
  isBooklets,
  canSeeSales = true,
}: {
  raffleId: string;
  orgId?: string;
  active: RaffleTab;
  isBooklets: boolean;
  canSeeSales?: boolean;
}) {
  const q = orgId ? `?org=${orgId}` : "";
  const tabs: { key: RaffleTab; label: string; href: string }[] = [
    { key: "resumen", label: "Configuración y resumen", href: `/panel/rifas/${raffleId}${q}` },
    ...(isBooklets
      ? [
          { key: "talonarios" as const, label: "Talonarios", href: `/panel/rifas/${raffleId}/talonarios${q}` },
          { key: "responsables" as const, label: "Responsables", href: `/panel/rifas/${raffleId}/responsables${q}` },
        ]
      : []),
    ...(canSeeSales ? [{ key: "ventas" as const, label: "Ventas", href: `/panel/rifas/${raffleId}/ventas${q}` }] : []),
    { key: "sorteos", label: "Sorteos", href: `/panel/rifas/${raffleId}/sorteos${q}` },
  ];

  return (
    <nav aria-label="Secciones de la rifa" className="-mx-1 flex gap-1.5 overflow-x-auto pb-1">
      {tabs.map((tab) => (
        <Link
          key={tab.key}
          href={tab.href}
          aria-current={tab.key === active ? "page" : undefined}
          className="inline-flex min-h-11 shrink-0 items-center rounded-xl border border-line bg-white px-4 text-sm font-medium text-navy-900 hover:bg-sky-50 aria-[current=page]:border-navy-900 aria-[current=page]:bg-sky-100 aria-[current=page]:font-semibold aria-[current=page]:text-navy-950"
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
