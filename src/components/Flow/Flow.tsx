export interface FlowStep {
  label: string;
  /** Shown under the label on wide screens */
  note?: string;
}

/** A left-to-right diagram of what a system does. */
function Flow({ steps }: { steps: FlowStep[] }) {
  return (
    <ol className="m-0 flex list-none p-0 text-[0.8rem]">
      {steps.map(({ label, note }) => (
        <li key={label} className="group flex-1 last:flex-none">
          <div className="flex items-center">
            <span className="whitespace-nowrap rounded border border-surface1 bg-base px-2 py-1 font-mono text-subtext1">
              {label}
            </span>
            <span className="flow-line group-last:hidden" aria-hidden />
          </div>
          {note && (
            <p className="mt-1.5 mb-0 hidden pr-4 text-subtext0 group-last:pr-0 lg:block">
              {note}
            </p>
          )}
        </li>
      ))}
    </ol>
  );
}

export default Flow;
