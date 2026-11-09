import type { Metadata } from "next";
import { emptyServiceForm } from "@/lib/service-form";
import { ServiceForm } from "@/components/admin/service-form";

export const metadata: Metadata = {
  title: "افزودن خدمت",
};

export default function NewServicePage() {
  return <ServiceForm initial={{ ...emptyServiceForm }} />;
}
