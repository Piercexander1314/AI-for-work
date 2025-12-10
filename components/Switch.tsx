"use client";

import { useId } from "react";

export const Switch = ({
  checked,
  onChange,
  label
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label?: string;
}) => {
  const id = useId();
  return (
    <label htmlFor={id} className="inline-flex items-center gap-2 cursor-pointer select-none text-sm">
      <div className={`w-11 h-6 rounded-full transition ${checked ? "bg-cyan-400" : "bg-slate-300 dark:bg-white/10"}`}>
        <div className={`h-5 w-5 bg-white rounded-full mt-0.5 ml-[2px] transition ${checked ? "translate-x-5" : ""}`} />
      </div>
      <input id={id} type="checkbox" className="hidden" checked={checked} onChange={e => onChange(e.target.checked)} />
      {label && <span className="text-slate-700 dark:text-slate-200">{label}</span>}
    </label>
  );
};
