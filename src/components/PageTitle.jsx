/** The title at the top of every page. `menu` goes at the right end of its line. */
export function PageTitle({ menu, className = '', children }) {
  return (
    <header className={`flex items-center justify-between gap-2 py-3 ${className}`}>
      <h1 className="mb-0 text-[clamp(1.5rem,6vw,2.6rem)] font-extrabold tracking-[-0.02em]">{children}</h1>
      {menu}
    </header>
  );
}
