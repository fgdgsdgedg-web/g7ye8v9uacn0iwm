export function Footer() {
  return (
    <footer className="relative z-10 mt-16 border-t border-white/5 py-8 text-center text-[11px] text-muted">
      <p>© {new Date().getFullYear()} Furry Market · All rights reserved</p>
      <p className="mt-1 opacity-70">Digital goods · Legal only</p>
    </footer>
  );
}
