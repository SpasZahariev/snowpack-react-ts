import { ReactNode } from 'react';
import Flow from '../Flow/Flow';

function System({
  figure,
  unit,
  context,
  children,
}: {
  figure: string;
  unit: string;
  context: string;
  children: ReactNode;
}) {
  return (
    <li className="border-t border-surface0 px-5 py-4 first:border-0 lg:py-5">
      <p className="m-0 flex flex-wrap items-baseline gap-x-2">
        <span className="font-mono text-2xl font-bold text-pink">{figure}</span>
        <span className="text-[1rem] text-text">{unit}</span>
      </p>
      <p className="mt-1 mb-0 text-sm text-subtext0">{context}</p>
      {/* Phones get the figures only, so the projects are not far down */}
      <div className="mt-3 hidden md:block">{children}</div>
    </li>
  );
}

/** The systems from the experience section that have a number or a shape worth seeing at a glance. */
function SystemsPanel() {
  return (
    <div className="overflow-hidden rounded-xl border border-surface0 bg-mantle">
      <h2 className="m-0 border-b border-surface0 bg-crust px-5 py-3 font-mono text-sm font-medium text-subtext0">
        Systems I've shipped
      </h2>
      <ul className="m-0 list-none p-0">
        <System
          figure="30 → <5 min"
          unit="to publish"
          context="150K+ funding messages an hour, JPMorgan Chase"
        >
          <div className="grid gap-1.5" aria-hidden>
            <div className="h-2 rounded-full bg-surface1" />
            <div className="h-2 w-1/6 rounded-full bg-pink" />
          </div>
        </System>
        <System
          figure="~500K"
          unit="records a day"
          context="Metadata sync service, led at EPAM Systems"
        >
          <Flow
            steps={[
              { label: 'sources' },
              { label: 'Java on Azure' },
              { label: 'systems' },
            ]}
          />
        </System>
        <System
          figure="Daily"
          unit="SQL lineage for auditors"
          context="Architected and led at EPAM Systems"
        >
          <Flow
            steps={[
              { label: 'warehouses' },
              { label: 'Python' },
              { label: 'Purview' },
            ]}
          />
        </System>
      </ul>
    </div>
  );
}

export default SystemsPanel;
