"use client";

import { useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { faDate, faDigits, faNum, parseIso, persianCalendarMonth, persianDayOfMonth } from "@/lib/datetime";
import { inputCls } from "./ui";

const WEEKDAYS = ["ش", "ی", "د", "س", "چ", "پ", "ج"];

/** انتخابگر شمسی؛ مقدار فرم را به ISO میلادی می‌فرستد تا مدل پایگاه داده ثابت بماند. */
export function PersianDatePicker({
  id,
  name,
  value,
  onChange,
}: {
  id: string;
  name: string;
  value: string;
  onChange: (iso: string) => void;
}) {
  const selected = parseIso(value);
  const selectedParts = new Intl.DateTimeFormat("fa-IR-u-ca-persian-nu-latn", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "numeric",
  }).formatToParts(Date.UTC(selected.y, selected.m - 1, selected.d, 12));
  const selectedYear = Number(selectedParts.find((p) => p.type === "year")?.value);
  const selectedMonth = Number(selectedParts.find((p) => p.type === "month")?.value);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState({ year: selectedYear, month: selectedMonth });
  const calendar = persianCalendarMonth(view.year, view.month);
  const cells: (string | null)[] = [
    ...Array.from({ length: calendar.firstWeekday }, () => null),
    ...calendar.days,
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const shiftMonth = (delta: number) => {
    const serial = view.year * 12 + view.month - 1 + delta;
    setView({ year: Math.floor(serial / 12), month: (serial % 12 + 12) % 12 + 1 });
  };

  return (
    <div className="relative">
      <input type="hidden" name={name} value={value} />
      <button
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          setView({ year: selectedYear, month: selectedMonth });
          setOpen((current) => !current);
        }}
        className={`${inputCls} flex min-h-11 items-center justify-between gap-2 text-right`}
      >
        <span className="flex items-center gap-2"><CalendarDays size={16} className="text-jade-500" aria-hidden />{faDate(value, { year: true })}</span>
        <span className="text-xs text-jade-950/40">انتخاب تاریخ</span>
      </button>

      {open ? (
        <div role="dialog" aria-label="انتخاب تاریخ شمسی" className="absolute right-0 z-30 mt-2 w-[min(19rem,calc(100vw-3rem))] rounded-2xl border border-cream-300 bg-cream-50 p-3 shadow-xl">
          <div className="mb-3 flex items-center justify-between">
            <button type="button" aria-label="ماه قبل" onClick={() => shiftMonth(-1)} className="grid size-9 place-items-center rounded-lg text-jade-700 hover:bg-jade-50"><ChevronRight size={18} /></button>
            <p className="text-sm font-bold text-jade-900">{calendar.monthName} {faDigits(view.year)}</p>
            <button type="button" aria-label="ماه بعد" onClick={() => shiftMonth(1)} className="grid size-9 place-items-center rounded-lg text-jade-700 hover:bg-jade-50"><ChevronLeft size={18} /></button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center">
            {WEEKDAYS.map((day, i) => <span key={`${day}-${i}`} className="py-1 text-[10px] font-bold text-jade-950/45">{day}</span>)}
            {cells.map((iso, i) => iso ? (
              <button
                key={iso}
                type="button"
                aria-pressed={iso === value}
                onClick={() => { onChange(iso); setOpen(false); }}
                className={`grid aspect-square place-items-center rounded-lg text-xs transition ${iso === value ? "bg-jade-900 font-bold text-cream-50" : "text-jade-900 hover:bg-gold-100"}`}
              >
                {faNum(persianDayOfMonth(iso))}
              </button>
            ) : <span key={`empty-${i}`} />)}
          </div>
          <p className="mt-2 text-center text-[10px] text-jade-950/40">تاریخ انتخاب‌شده: {faDate(value, { weekday: true, year: true })}</p>
        </div>
      ) : null}
    </div>
  );
}
