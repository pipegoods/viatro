"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { PlusCircle } from "lucide-react";
import {
  createBillingProfileAction,
  type CreateBillingProfileState,
} from "@/app/actions/billing-profiles";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { toast } from "sonner";

const initialState: CreateBillingProfileState = {
  success: false,
};

type CreateBillingProfileSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Se llama tras crear el perfil (útil para preseleccionar en movimientos). */
  onCreated?: (profileId: string) => void;
};

export function CreateBillingProfileSheet({
  open,
  onOpenChange,
  onCreated,
}: CreateBillingProfileSheetProps) {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(
    createBillingProfileAction,
    initialState
  );

  useEffect(() => {
    if (!state.success || !state.profileId) return;

    toast.success("Perfil de facturación guardado");
    onCreated?.(state.profileId);
    onOpenChange(false);
    router.refresh();
  }, [state.success, state.profileId, onCreated, onOpenChange, router]);

  const v = state.submittedValues;
  const formKey = state.success
    ? "success"
    : v
      ? "with-values"
      : open
        ? `open-${open}`
        : "initial";

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex flex-col sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Nuevo perfil de facturación</SheetTitle>
          <SheetDescription>
            Razón social, NIT y correo para pedir factura electrónica sin
            buscarlos cada vez.
          </SheetDescription>
        </SheetHeader>

        <form
          key={formKey}
          id="create-billing-profile-form"
          action={formAction}
          className="flex flex-1 flex-col gap-4 overflow-y-auto py-2"
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="bp-label">Nombre corto</Label>
            <Input
              id="bp-label"
              name="label"
              placeholder="Ej. Mi empresa"
              defaultValue={v?.label}
              required
              autoFocus
              aria-invalid={!!state.fieldErrors?.label}
            />
            {state.fieldErrors?.label && (
              <p className="text-xs text-destructive" role="alert">
                {state.fieldErrors.label.join(", ")}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="bp-razonSocial">Razón social</Label>
            <Input
              id="bp-razonSocial"
              name="razonSocial"
              placeholder="Nombre legal completo"
              defaultValue={v?.razonSocial}
              required
              aria-invalid={!!state.fieldErrors?.razonSocial}
            />
            {state.fieldErrors?.razonSocial && (
              <p className="text-xs text-destructive" role="alert">
                {state.fieldErrors.razonSocial.join(", ")}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="bp-nit">NIT</Label>
            <Input
              id="bp-nit"
              name="nit"
              placeholder="Ej. 900.123.456-7"
              defaultValue={v?.nit}
              required
              aria-invalid={!!state.fieldErrors?.nit}
            />
            {state.fieldErrors?.nit && (
              <p className="text-xs text-destructive" role="alert">
                {state.fieldErrors.nit.join(", ")}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="bp-email">Correo de facturación</Label>
            <Input
              id="bp-email"
              name="billingEmail"
              type="email"
              placeholder="facturacion@empresa.com"
              defaultValue={v?.billingEmail}
              required
              aria-invalid={!!state.fieldErrors?.billingEmail}
            />
            {state.fieldErrors?.billingEmail && (
              <p className="text-xs text-destructive" role="alert">
                {state.fieldErrors.billingEmail.join(", ")}
              </p>
            )}
          </div>

          {state.formError && !state.success && (
            <Alert variant="destructive">
              <AlertDescription>{state.formError}</AlertDescription>
            </Alert>
          )}
        </form>

        <SheetFooter className="gap-2 sm:gap-0">
          <SheetClose asChild>
            <Button type="button" variant="outline">
              Cancelar
            </Button>
          </SheetClose>
          <Button
            type="submit"
            form="create-billing-profile-form"
            disabled={isPending}
          >
            {isPending ? (
              "Guardando…"
            ) : (
              <>
                <PlusCircle className="size-4" />
                Guardar perfil
              </>
            )}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
