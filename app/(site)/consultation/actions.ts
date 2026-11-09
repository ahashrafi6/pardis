"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { normalizeMobile } from "@/lib/phone";
import { consumeRateLimit } from "@/lib/rate-limit";

export type ConsultationState = {
  error?: string;
  success?: boolean;
};

const consultationSchema = z.object({
  phone: z.string().trim().min(1, "شماره موبایل را وارد کنید."),
  message: z
    .string()
    .trim()
    .max(500, "توضیح کوتاه حداکثر ۵۰۰ کاراکتر باشد.")
    .optional()
    .default(""),
  sourcePage: z.string().trim().max(300).optional().default("/"),
  serviceId: z.string().trim().max(60).optional().default(""),
});

export async function submitConsultationAction(
  _previousState: ConsultationState,
  formData: FormData,
): Promise<ConsultationState> {
  const parsed = consultationSchema.safeParse({
    phone: String(formData.get("phone") ?? ""),
    message: String(formData.get("message") ?? ""),
    sourcePage: String(formData.get("sourcePage") ?? "/"),
    serviceId: String(formData.get("serviceId") ?? ""),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "اطلاعات فرم معتبر نیست." };
  }

  const phone = normalizeMobile(parsed.data.phone);
  if (!phone) {
    return { error: "شماره موبایل معتبر نیست. نمونه: ۰۹۱۲۳۴۵۶۷۸۹" };
  }

  const headerStore = await headers();
  const forwarded = headerStore.get("x-forwarded-for") ?? "";
  const ip = forwarded.split(",")[0]?.trim() || headerStore.get("x-real-ip") || "local";

  if (!consumeRateLimit(`lead:${ip}`, 5, 15 * 60 * 1000)) {
    return { error: "تعداد درخواست‌ها زیاد بود. لطفاً چند دقیقه دیگر دوباره تلاش کنید." };
  }

  try {
    let serviceId: string | null = null;
    if (parsed.data.serviceId) {
      const service = await prisma.service.findFirst({
        where: { id: parsed.data.serviceId, deletedAt: null },
        select: { id: true },
      });
      serviceId = service?.id ?? null;
    }

    await prisma.lead.create({
      data: {
        phone,
        message: parsed.data.message || null,
        sourcePage: parsed.data.sourcePage.slice(0, 300) || "/",
        serviceId,
        status: "NEW",
      },
    });
  } catch {
    return { error: "ثبت درخواست انجام نشد. لطفاً دوباره تلاش کنید یا با ما تماس بگیرید." };
  }

  return { success: true };
}
