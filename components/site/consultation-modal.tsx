"use client";

import {
  createContext,
  useActionState,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import { CheckCircle2, Clock3, MapPin, MessageSquareText, Phone, X } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import {
  submitConsultationAction,
  type ConsultationState,
} from "@/app/(site)/consultation/actions";

type ConsultationContextValue = {
  openConsultation: (options?: { serviceId?: string }) => void;
};

const ConsultationContext = createContext<ConsultationContextValue | null>(null);

export function useConsultation() {
  const context = useContext(ConsultationContext);
  if (!context) {
    throw new Error("useConsultation must be used inside ConsultationProvider");
  }
  return context;
}

type DialogStatus = "closed" | "open" | "closing";

const initialState: ConsultationState = {};

export function ConsultationProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<DialogStatus>("closed");
  const [serviceId, setServiceId] = useState<string | undefined>(undefined);
  const closeTimer = useRef<number | null>(null);

  const value = useMemo<ConsultationContextValue>(
    () => ({
      openConsultation: (options) => {
        if (closeTimer.current) {
          window.clearTimeout(closeTimer.current);
          closeTimer.current = null;
        }
        setServiceId(options?.serviceId);
        setStatus("open");
      },
    }),
    [],
  );

  function close() {
    setStatus("closing");
    closeTimer.current = window.setTimeout(() => {
      setStatus("closed");
      closeTimer.current = null;
    }, 200);
  }

  useEffect(() => {
    return () => {
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
    };
  }, []);

  return (
    <ConsultationContext.Provider value={value}>
      {children}
      {status !== "closed" ? (
        <ConsultationDialog status={status} serviceId={serviceId} onClose={close} />
      ) : null}
    </ConsultationContext.Provider>
  );
}

export function ConsultationTrigger({
  className,
  children,
  ariaLabel,
  serviceId,
}: {
  className?: string;
  children: React.ReactNode;
  ariaLabel?: string;
  serviceId?: string;
}) {
  const context = useConsultation();

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      className={className}
      onClick={() => context.openConsultation({ serviceId })}
    >
      {children}
    </button>
  );
}

function ConsultationDialog({
  status,
  serviceId,
  onClose,
}: {
  status: Exclude<DialogStatus, "closed">;
  serviceId?: string;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const panelRef = useRef<HTMLDivElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const [state, formAction, isPending] = useActionState(submitConsultationAction, initialState);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => phoneInputRef.current?.focus(), 80);

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key !== "Tab" || !panelRef.current) return;

      const focusables = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className="consultation-overlay fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-4"
      data-state={status}
      role="presentation"
    >
      <button
        type="button"
        aria-label="بستن پنجره مشاوره"
        tabIndex={-1}
        className="absolute inset-0 h-full w-full cursor-default bg-brand-navy/65 backdrop-blur-sm"
        onClick={onClose}
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="consultation-title"
        data-state={status}
        className="consultation-panel relative max-h-[94vh] w-full overflow-y-auto rounded-t-3xl bg-white shadow-[0_30px_80px_rgba(3,12,26,0.45)] sm:max-w-3xl sm:rounded-3xl"
      >
        <button
          type="button"
          aria-label="بستن"
          onClick={onClose}
          className="absolute top-3 left-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-white/85 text-brand-navy shadow-sm transition hover:bg-white hover:text-brand-orange sm:bg-slate-100"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="grid sm:grid-cols-[250px_minmax(0,1fr)]">
          <aside className="relative order-2 overflow-hidden bg-brand-navy px-6 py-7 text-white sm:order-1 sm:p-7">
            <div
              className="absolute -top-16 -left-16 h-48 w-48 rounded-full bg-brand-orange/20 blur-2xl"
              aria-hidden="true"
            />
            <div className="relative">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-brand-orange">
                <MessageSquareText className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 id="consultation-title" className="mt-4 text-lg font-black">
                مشاوره رایگان
              </h3>
              <p className="mt-2 text-xs leading-6 text-blue-100">
                شماره موبایل خود را بگذارید؛ کارشناسان پردیس سرویس در اولین فرصت با شما تماس
                می‌گیرند.
              </p>

              <a
                href={siteConfig.phoneHref}
                dir="ltr"
                className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-brand-orange px-4 py-3 text-base font-black text-white transition hover:bg-orange-600"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                {siteConfig.phone}
              </a>

              <ul className="mt-6 grid gap-3 text-[11px] font-semibold text-blue-100">
                <li className="flex items-center gap-2">
                  <Clock3 className="h-4 w-4 text-brand-orange" aria-hidden="true" />
                  پاسخ‌گویی در ساعات کاری
                </li>
                <li className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-brand-orange" aria-hidden="true" />
                  {siteConfig.address}
                </li>
              </ul>
            </div>
          </aside>

          <div className="order-1 p-6 sm:order-2 sm:p-7">
            {state.success ? (
              <div className="grid place-items-center py-10 text-center">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-green-50 text-green-600">
                  <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-black text-brand-navy">درخواست شما ثبت شد</h3>
                <p className="mt-2 max-w-xs text-sm leading-7 text-slate-500">
                  همکاران ما به‌زودی با شما تماس می‌گیرند. اگر فوری است، می‌توانید همین حالا تماس
                  بگیرید.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-6 rounded-xl bg-brand-navy px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#123b69]"
                >
                  بستن
                </button>
              </div>
            ) : (
              <form action={formAction} className="grid gap-4">
                <input type="hidden" name="sourcePage" value={pathname} />
                <input type="hidden" name="serviceId" value={serviceId ?? ""} />

                <div>
                  <h2 className="text-lg font-black text-brand-navy">درخواست مشاوره</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    فقط شماره موبایل و یک توضیح کوتاه لازم است.
                  </p>
                </div>

                <label className="grid gap-1.5 text-xs font-bold text-brand-navy">
                  شماره موبایل
                  <input
                    ref={phoneInputRef}
                    type="tel"
                    name="phone"
                    required
                    inputMode="tel"
                    autoComplete="tel"
                    dir="ltr"
                    placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-left text-sm font-semibold text-slate-800 transition outline-none focus:border-brand-orange focus:ring-2 focus:ring-orange-100"
                  />
                </label>

                <label className="grid gap-1.5 text-xs font-bold text-brand-navy">
                  توضیح کوتاه
                  <textarea
                    name="message"
                    rows={3}
                    maxLength={500}
                    placeholder="مثلاً برای نقاشی یک واحد ۸۰ متری در پردیس مشاوره می‌خواهم."
                    className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm leading-7 text-slate-800 transition outline-none focus:border-brand-orange focus:ring-2 focus:ring-orange-100"
                  />
                </label>

                {state.error ? (
                  <p
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-semibold text-red-700"
                  >
                    {state.error}
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-orange px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  {isPending ? "در حال ارسال…" : "ثبت درخواست مشاوره"}
                </button>

                <p className="text-[10px] leading-5 text-slate-400">
                  شماره شما فقط برای پاسخ به همین درخواست استفاده می‌شود.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
