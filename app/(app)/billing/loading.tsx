import { ViewTransition } from "react";
import { BillingProfilesSkeleton } from "@/components/viatro/billing-profiles-page";

export default function BillingLoading() {
  return (
    <ViewTransition exit="slide-down">
      <BillingProfilesSkeleton />
    </ViewTransition>
  );
}
