import { PortfolioIntro } from "@/components/layout/PortfolioIntro";

/**
 * One portfolio for all its addresses. It lives in the layout because Next
 * keeps layouts mounted: going back or forward never starts it again.
 */
export default function PortfolioLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <main>
      <PortfolioIntro />
      {children}
    </main>
  );
}
