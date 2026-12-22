import { useCallback, useRef, useState, type FocusEvent, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowUpLeft,
  CheckCircle2,
  Clock3,
  Mail,
  MessageCircle,
  Phone,
  Send,
  Sparkles,
  XCircle,
} from "lucide-react";
import { PageHero, Section } from "@/components/blocks";
import { Field, FieldInput, FieldSelect, FieldTextarea, buttonVariants } from "@/components/ui";
import {
  CONTACT_CHANNELS,
  CONTACT_SERVICE_OPTIONS,
  SOCIAL_LINKS,
} from "@/constants/contact";
import { SEO } from "@/seo";
import { ROUTES } from "@/router/routes";
import { cn } from "@/lib/utils";

const MOTION_EASE: [number, number, number, number] = [0.2, 0, 0, 1];
const REVEAL = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.25, ease: MOTION_EASE },
} as const;

const SOCIAL_ICONS: Record<(typeof SOCIAL_LINKS)[number]["label"], string> = {
  Instagram: "instagram",
  TikTok: "tiktok",
  Facebook: "facebook",
  LinkedIn: "linkedin",
  YouTube: "youtube",
  Linktree: "linktree",
};

const SOCIAL_DESCRIPTIONS: Record<(typeof SOCIAL_LINKS)[number]["label"], string> = {
  Instagram: "لقطات من أنشطتنا وأحدث أخبارنا",
  TikTok: "محتوى تقني سريع ومفيد",
  Facebook: "تحديثات خوارزم وأخبار المجتمع",
  LinkedIn: "تابع رحلتنا وأعمالنا المهنية",
  YouTube: "الدروس والمحتوى التقني",
  Linktree: "كل روابط خوارزم في مكان واحد",
};

const CONTACT_ICONS = {
  الهاتف: Phone,
  "البريد الإلكتروني": Mail,
  واتساب: MessageCircle,
};

type FormStatus = "idle" | "sending" | "success" | "error";
type FieldName = "name" | "email" | "phone" | "service" | "preferredContact" | "message";
type FieldErrors = Partial<Record<FieldName, string>>;

function validateField(name: string, value: string): string | undefined {
  const clean = value.trim();

  switch (name as FieldName) {
    case "name":
      if (clean.length < 2) return "اكتب اسمك بشكل صحيح (حرفين على الأقل).";
      break;
    case "email":
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return "اكتب بريدًا إلكترونيًا صحيحًا.";
      break;
    case "phone":
      if (clean && !/^[+()\d\s-]{7,30}$/.test(clean)) return "راجع رقم الهاتف أو اتركه فارغًا.";
      break;
    case "service":
      if (!clean) return "اختار نوع الخدمة اللي مهتم بيها.";
      break;
    case "message":
      if (clean.length < 10) return "اكتب تفاصيل أكتر (10 أحرف على الأقل).";
      break;
  }

  return undefined;
}

function getFormErrors(form: HTMLFormElement): FieldErrors {
  const data = new FormData(form);
  const errors: FieldErrors = {};

  for (const [name, value] of data.entries()) {
    if (typeof value !== "string") continue;
    const error = validateField(name, value);
    if (error) errors[name as FieldName] = error;
  }

  return errors;
}

function ContactPage() {
  const [status, setStatus] = useState<FormStatus>("idle");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [validatedFields, setValidatedFields] = useState<Partial<Record<FieldName, boolean>>>({});
  const formRef = useRef<HTMLFormElement>(null);

  function handleFieldBlur(event: FocusEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const { name, value } = event.currentTarget;
    const error = validateField(name, value);
    if (name === "email" || name === "phone") {
      setValidatedFields((current) => ({ ...current, [name]: Boolean(value.trim()) && !error }));
    }
    setFieldErrors((current) => {
      const next = { ...current };
      if (error) next[name as FieldName] = error;
      else delete next[name as FieldName];
      return next;
    });
  }

  const closeSuccess = useCallback(() => {
    formRef.current?.reset();
    setFieldErrors({});
    setValidatedFields({});
    setStatus("idle");
    window.setTimeout(() => {
      formRef.current?.querySelector<HTMLElement>("input:not([type='hidden']), select, textarea")?.focus();
    }, 0);
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending" || status === "success") return;

    const form = event.currentTarget;
    const errors = getFormErrors(form);
    setFieldErrors(errors);

    const firstError = Object.keys(errors)[0];
    if (firstError) {
      const firstField = form.elements.namedItem(firstError);
      if (firstField instanceof HTMLElement) firstField.focus();
      return;
    }

    setStatus("sending");
    const startedAt = performance.now();
    let sent = false;

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form).entries())),
      });
      if (!response.ok) throw new Error("Contact request failed");
      sent = true;
    } catch {
      sent = false;
    }

    const remaining = 600 - (performance.now() - startedAt);
    if (remaining > 0) {
      await new Promise((resolve) => window.setTimeout(resolve, remaining));
    }

    setStatus(sent ? "success" : "error");
  }

  return (
    <>
      <SEO
        title="تواصل معنا"
        description="تواصل مع خوارزم لبدء مشروعك أو الاستفسار عن الدورات والخدمات التقنية."
        canonical={ROUTES.contact}
        breadcrumb={[
          { name: "الرئيسية", path: ROUTES.home },
          { name: "تواصل معنا" },
        ]}
      />

      <PageHero
        title="خلّينا نبدأ حاجة مميزة سوا"
        lead="عندك فكرة، مشروع، أو استفسار؟ احكيلنا عنه، وفريق خوارزم هيساعدك تاخد أول خطوة."
      />

      <Section tone="background" containerClassName="py-10 md:py-16">
        <div className="grid gap-5 lg:grid-cols-[0.88fr_1.12fr] lg:items-start">
          <motion.aside
            {...REVEAL}
            className="relative isolate overflow-hidden rounded-2xl bg-navy p-5 text-white shadow-[0_24px_48px_rgba(15,31,69,0.12)] sm:p-7 lg:p-8"
          >
            <div aria-hidden="true" className="pointer-events-none absolute -left-20 -top-20 -z-10 size-56 rounded-full bg-brand/15 blur-3xl" />
            <span className="inline-flex size-11 items-center justify-center rounded-xl bg-brand text-navy">
              <Sparkles className="size-5" />
            </span>
            <p className="mt-5 text-xs font-semibold text-brand">خلّينا نتكلم</p>
            <h2 className="mt-2 max-w-md font-heading text-2xl font-bold leading-relaxed sm:text-3xl">
              كل فكرة تستاهل إنها تبدأ.
            </h2>
            <p className="mt-3 max-w-md text-sm leading-7 text-white/70">
              اختار طريقة التواصل المناسبة ليك، واحكيلنا عن فكرتك أو سؤالك. فريق خوارزم هيراجع رسالتك ويرجعلك.
            </p>

            <div className="mt-7 space-y-3">
              {CONTACT_CHANNELS.map((channel, index) => {
                const Icon = CONTACT_ICONS[channel.label as keyof typeof CONTACT_ICONS];
                const isWhatsApp = channel.label === "واتساب";
                return (
                  <motion.a
                    key={channel.label}
                    href={channel.href}
                    target={isWhatsApp ? "_blank" : undefined}
                    rel={isWhatsApp ? "noopener noreferrer" : undefined}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.25, delay: Math.min(index, 5) * 0.06, ease: MOTION_EASE }}
                    whileHover={{ y: -4, borderColor: "rgba(229,182,92,0.6)", backgroundColor: "rgba(255,255,255,0.1)" }}
                    whileTap={{ scale: 0.98 }}
                    className="group flex min-h-16 items-center gap-3 rounded-xl border border-white/10 bg-white/[0.055] p-3.5 outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand/15 text-brand">
                      <Icon className="size-4.5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs text-white/55">{channel.label}</span>
                      <span className="mt-1 block break-all text-sm font-semibold text-white">{channel.value}</span>
                    </span>
                    <ArrowUpLeft className="size-4 shrink-0 text-white/45 transition-transform duration-200 group-hover:-translate-x-1 group-hover:text-brand" />
                  </motion.a>
                );
              })}
            </div>

            <div className="mt-6 flex items-center gap-2.5 border-t border-white/10 pt-5 text-xs text-white/65">
              <Clock3 className="size-4 text-brand" />
              <span>هنحاول نرد عليك في أقرب وقت ممكن.</span>
            </div>
          </motion.aside>

          <motion.div
            {...REVEAL}
            transition={{ duration: 0.25, delay: 0.06, ease: MOTION_EASE }}
            className="relative rounded-2xl border border-border bg-surface p-5 shadow-[0_3px_9px_rgba(15,31,69,0.06)] sm:p-7 lg:p-8"
          >
            <div className="mb-6">
              <p className="text-xs font-bold text-brand-ink">نموذج التواصل</p>
              <h2 className="mt-2 font-heading text-2xl font-bold text-foreground">احكيلنا عن اللي في بالك</h2>
              <p className="mt-2 text-sm leading-7 text-muted">املأ البيانات دي، ورسالتك هتوصل لفريقنا مباشرة.</p>
            </div>

            <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-4">
              <fieldset disabled={status === "sending"} className="space-y-4 disabled:opacity-75">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="الاسم بالكامل">
                    <FieldInput
                      required name="name" autoComplete="name" minLength={2} maxLength={80}
                      placeholder="اكتب اسمك" className={cn("text-right hover:border-border-strong", fieldErrors.name && "border-danger focus:border-danger focus:ring-danger/15")}
                      aria-invalid={Boolean(fieldErrors.name)} aria-describedby={fieldErrors.name ? "contact-name-error" : undefined}
                      onBlur={handleFieldBlur}
                    />
                    {fieldErrors.name && <motion.span id="contact-name-error" initial={{ x: 0 }} animate={{ x: [0, -4, 4, -4, 0] }} transition={{ duration: 0.24 }} className="mt-1.5 block text-xs font-semibold text-danger">{fieldErrors.name}</motion.span>}
                  </Field>
                  <Field label="البريد الإلكتروني">
                    <FieldInput
                      required type="email" name="email" autoComplete="email" maxLength={120}
                      placeholder="name@example.com" className={cn("text-left hover:border-border-strong", fieldErrors.email ? "border-danger focus:border-danger focus:ring-danger/15" : validatedFields.email ? "border-success focus:border-success focus:ring-success/15" : "")}
                      dir="ltr" aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? "contact-email-error" : undefined}
                      onBlur={handleFieldBlur}
                    />
                    {fieldErrors.email ? <motion.span id="contact-email-error" initial={{ x: 0 }} animate={{ x: [0, -4, 4, -4, 0] }} transition={{ duration: 0.24 }} className="mt-1.5 block text-xs font-semibold text-danger">{fieldErrors.email}</motion.span> : validatedFields.email && <span className="mt-1.5 block text-xs font-semibold text-success">تم التحقق</span>}
                  </Field>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="رقم الهاتف (اختياري)">
                    <FieldInput
                      type="tel" name="phone" autoComplete="tel" maxLength={30} placeholder="+20 1X XXXX XXXX"
                      className={cn("text-left hover:border-border-strong", fieldErrors.phone ? "border-danger focus:border-danger focus:ring-danger/15" : validatedFields.phone ? "border-success focus:border-success focus:ring-success/15" : "")}
                      dir="ltr" aria-invalid={Boolean(fieldErrors.phone)} aria-describedby={fieldErrors.phone ? "contact-phone-error" : undefined}
                      onBlur={handleFieldBlur}
                    />
                    {fieldErrors.phone ? <motion.span id="contact-phone-error" initial={{ x: 0 }} animate={{ x: [0, -4, 4, -4, 0] }} transition={{ duration: 0.24 }} className="mt-1.5 block text-xs font-semibold text-danger">{fieldErrors.phone}</motion.span> : validatedFields.phone && <span className="mt-1.5 block text-xs font-semibold text-success">تم التحقق</span>}
                  </Field>
                  <Field label="إيه نوع الخدمة اللي مهتم بيها؟">
                    <FieldSelect
                      name="service" defaultValue="" required
                      className={cn("text-right hover:border-border-strong focus:ring-2 focus:ring-focus/20", fieldErrors.service && "border-danger focus:border-danger focus:ring-danger/15")}
                      aria-invalid={Boolean(fieldErrors.service)} aria-describedby={fieldErrors.service ? "contact-service-error" : undefined}
                      onBlur={handleFieldBlur}
                    >
                      <option value="" disabled>اختار الخدمة</option>
                      {CONTACT_SERVICE_OPTIONS.map((service) => <option key={service} value={service}>{service}</option>)}
                      <option value="استفسار عام">استفسار عام</option>
                      <option value="شراكة أو تعاون">شراكة أو تعاون</option>
                    </FieldSelect>
                    {fieldErrors.service && <motion.span id="contact-service-error" initial={{ x: 0 }} animate={{ x: [0, -4, 4, -4, 0] }} transition={{ duration: 0.24 }} className="mt-1.5 block text-xs font-semibold text-danger">{fieldErrors.service}</motion.span>}
                  </Field>
                </div>

                <Field label="تحب نتواصل معاك عن طريق؟">
                  <FieldSelect name="preferredContact" defaultValue="البريد الإلكتروني" className="text-right hover:border-border-strong focus:ring-2 focus:ring-focus/20" onBlur={handleFieldBlur}>
                    <option>البريد الإلكتروني</option>
                    <option>واتساب</option>
                    <option>مكالمة هاتفية</option>
                  </FieldSelect>
                </Field>

                <Field label="تفاصيل رسالتك">
                  <FieldTextarea
                    required name="message" minLength={10} maxLength={3000}
                    placeholder="اكتب تفاصيل فكرتك أو استفسارك هنا..." rows={4}
                    className={cn("text-right leading-7 hover:border-border-strong", fieldErrors.message && "border-danger focus:border-danger focus:ring-danger/15")}
                    aria-invalid={Boolean(fieldErrors.message)} aria-describedby={fieldErrors.message ? "contact-message-error" : undefined}
                    onBlur={handleFieldBlur}
                  />
                  {fieldErrors.message && <motion.span id="contact-message-error" initial={{ x: 0 }} animate={{ x: [0, -4, 4, -4, 0] }} transition={{ duration: 0.24 }} className="mt-1.5 block text-xs font-semibold text-danger">{fieldErrors.message}</motion.span>}
                </Field>

                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="contact-website">اترك هذا الحقل فارغًا</label>
                  <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
                </div>

                <motion.button
                  type="submit"
                  disabled={status === "sending"}
                  aria-busy={status === "sending"}
                  whileHover={status === "sending" ? undefined : { y: -2, boxShadow: "0 8px 18px rgba(15,31,69,0.12)" }}
                  whileTap={status === "sending" ? undefined : { scale: 0.98 }}
                  transition={{ duration: 0.15, ease: MOTION_EASE }}
                  className={cn(buttonVariants({ variant: "primary", size: "lg" }), "flex w-full items-center justify-center gap-2 rounded-control py-3 text-sm disabled:cursor-not-allowed disabled:opacity-45")}
                >
                  {status === "sending" ? (
                    <>
                      <span className="size-4 animate-spin rounded-full border-2 border-navy/30 border-t-navy [animation-duration:800ms]" />
                      جارٍ الإرسال...
                    </>
                  ) : (
                    <>
                      <Send className="size-4" />
                      إرسال الرسالة
                      <ArrowLeft className="size-4" />
                    </>
                  )}
                </motion.button>
              </fieldset>
            </form>

            <AnimatePresence>
              {status !== "idle" && (
                <motion.div
                  key={status}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: MOTION_EASE }}
                  className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-surface/90 p-5 backdrop-blur-sm"
                >
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.2, ease: MOTION_EASE }}
                    className="w-full max-w-sm text-center"
                  >
                    {status === "sending" && (
                      <div role="status" aria-live="polite" className="flex flex-col items-center">
                        <span className="flex size-16 items-center justify-center rounded-full bg-brand/15 text-brand-ink">
                          <span className="size-8 animate-spin rounded-full border-[3px] border-brand/25 border-t-brand-ink [animation-duration:800ms]" />
                        </span>
                        <h3 className="mt-5 font-heading text-xl font-bold text-foreground">بنرسل رسالتك دلوقتي</h3>
                        <p className="mt-2 text-sm leading-7 text-muted">ثواني بسيطة، وخليك معانا.</p>
                      </div>
                    )}

                    {status === "success" && (
                      <div role="status" aria-live="polite" className="flex flex-col items-center">
                        <span className="flex size-16 items-center justify-center rounded-full bg-success-bg text-success">
                          <CheckCircle2 className="size-9" />
                        </span>
                        <h3 className="mt-5 font-heading text-xl font-bold text-foreground">وصلتنا رسالتك بنجاح!</h3>
                        <p className="mt-2 text-sm leading-7 text-muted">شكرًا لتواصلك مع خوارزم. هنراجع رسالتك ونتواصل معاك قريب.</p>
                        <button type="button" onClick={closeSuccess} className="mt-5 min-h-11 rounded-control bg-brand px-6 font-heading text-sm font-semibold text-navy transition hover:bg-brand-hover active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
                          تم
                        </button>
                      </div>
                    )}

                    {status === "error" && (
                      <div role="alert" className="flex flex-col items-center">
                        <span className="flex size-16 items-center justify-center rounded-full bg-danger-bg text-danger">
                          <XCircle className="size-9" />
                        </span>
                        <h3 className="mt-5 font-heading text-xl font-bold text-foreground">تعذّر إرسال الرسالة</h3>
                        <p className="mt-2 text-sm leading-7 text-muted">اتأكد من اتصال الإنترنت وحاول تاني. بياناتك لسه موجودة في النموذج.</p>
                        <button type="button" onClick={() => formRef.current?.requestSubmit()} className="mt-5 min-h-11 rounded-control bg-brand px-6 font-heading text-sm font-semibold text-navy transition hover:bg-brand-hover active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
                          إعادة المحاولة
                        </button>
                      </div>
                    )}
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </Section>

      <Section tone="background" containerClassName="pb-12 pt-2 md:pb-16">
        <motion.div {...REVEAL} className="mb-7 text-center">
          <p className="text-xs font-bold text-brand-ink">خليك قريب مننا</p>
          <h2 className="mt-2 font-heading text-2xl font-bold text-foreground">تابع خوارزم على السوشيال ميديا</h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm leading-7 text-muted">تابع آخر أخبار خوارزم، المحتوى التقني، والمشروعات الجديدة من خلال منصاتنا المختلفة.</p>
        </motion.div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SOCIAL_LINKS.map((social, index) => (
            <motion.a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.25, delay: Math.min(index, 5) * 0.06, ease: MOTION_EASE }}
              whileHover={{ y: -4, borderColor: "rgba(229,182,92,0.75)", boxShadow: "0 24px 48px rgba(15,31,69,0.08)" }}
              whileTap={{ scale: 0.98 }}
              className="group flex min-h-24 items-center gap-3 rounded-xl border border-border bg-surface p-4 shadow-[0_3px_9px_rgba(15,31,69,0.06)] outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-navy text-brand transition-colors duration-150 group-hover:bg-brand group-hover:text-navy">
                <img
                  src={`https://api.iconify.design/simple-icons/${SOCIAL_ICONS[social.label]}.svg?color=%23E5B65C`}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  className="size-5 transition duration-150 group-hover:brightness-0"
                />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-foreground">{social.label}</span>
                <span className="mt-1 block text-xs leading-5 text-muted">{SOCIAL_DESCRIPTIONS[social.label]}</span>
              </span>
              <ArrowUpLeft className="size-4 shrink-0 text-muted transition-transform duration-200 group-hover:-translate-x-1 group-hover:text-brand-ink" />
            </motion.a>
          ))}
        </div>
      </Section>

      <Section tone="navy" containerClassName="py-9 md:py-11">
        <div className="flex flex-col items-center justify-between gap-4 text-center md:flex-row md:text-right">
          <div>
            <p className="text-xs font-semibold text-brand">عندك فكرة مستنيّة التنفيذ؟</p>
            <h2 className="mt-2 font-heading text-xl font-bold text-white sm:text-2xl">خلّي الخطوة الجاية تبدأ مع خوارزم.</h2>
          </div>
          <motion.a
            href="https://wa.me/201037211039"
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ y: -2, boxShadow: "0 8px 18px rgba(0,0,0,0.16)" }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.15, ease: MOTION_EASE }}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-control bg-brand px-6 font-heading text-sm font-bold text-navy outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-navy"
          >
            <MessageCircle className="size-4" />
            كلمنا على واتساب
            <ArrowUpLeft className="size-4" />
          </motion.a>
        </div>
      </Section>
    </>
  );
}

export { ContactPage };
export default ContactPage;
