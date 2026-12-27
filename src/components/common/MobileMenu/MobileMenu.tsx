import { useState, ReactNode } from 'react';
import { X } from 'lucide-react';
import { Drawer } from '../../ui';

interface Props {
  menuItems: { label: string; href: string }[];
  children: ReactNode;
}

function MobileMenu({ menuItems, children }: Props) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setDrawerOpen(true)}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-transparent text-pink transition-colors hover:border-pink/25 hover:bg-surface0/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink"
        aria-expanded={drawerOpen}
        aria-label="Open navigation menu"
      >
        {children}
      </button>
      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        label="Navigation menu"
      >
        <nav
          className="px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2"
          aria-label="Primary"
        >
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="ml-auto flex h-11 items-center gap-2 px-2 text-sm text-subtext0 hover:text-pink"
          >
            Close
            <X size={18} aria-hidden />
          </button>
          <ul className="m-0 list-none divide-y divide-surface1/60 p-0">
            {menuItems.map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  onClick={() => setDrawerOpen(false)}
                  className="block w-full py-3.5 pl-1 pr-2 text-left text-[1rem] font-medium tracking-wide text-subtext1 no-underline transition-colors hover:text-pink active:bg-surface0/40"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </Drawer>
    </>
  );
}

export default MobileMenu;
