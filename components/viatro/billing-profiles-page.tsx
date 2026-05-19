"use client";

import { useActionState, useState } from "react";
import { PlusCircle } from "lucide-react";
import type { BillingProfile } from "@/prisma/generated/client/client";
import {
  updateBillingProfileAction,
  deleteBillingProfileAction,
  type UpdateBillingProfileState,
} from "@/app/actions/billing-profiles";
import { CreateBillingProfileSheet } from "@/components/viatro/create-billing-profile-sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

type BillingProfilesPageProps = {
  profiles: BillingProfile[];
};

export function BillingProfilesSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Skeleton className="h-7 w-52" />
        <Skeleton className="mt-2 h-4 w-80" />
      </div>
      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="mt-2 h-3 w-72" />
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex flex-col gap-1.5">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-9 w-full rounded-md" />
            </div>
          ))}
        </div>
      </section>
      <section className="flex flex-col gap-3">
        <Skeleton className="h-5 w-36" />
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {Array.from({ length: 2 }).map((_, i) => (
            <div
              key={i}
              className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm"
            >
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-48" />
              <div className="grid grid-cols-2 gap-3">
                <Skeleton className="h-9 w-full rounded-md" />
                <Skeleton className="h-9 w-full rounded-md" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

const initialUpdateState: UpdateBillingProfileState = {
  success: false,
};

export function BillingProfilesPage({ profiles }: BillingProfilesPageProps) {
  const [createSheetOpen, setCreateSheetOpen] = useState(false);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground">
            Datos de facturación
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Guarda los datos fiscales de tus empresas o clientes para pedir
            facturas electrónicas sin buscarlos cada vez.
          </p>
        </div>
        <Button type="button" onClick={() => setCreateSheetOpen(true)}>
          <PlusCircle className="size-4" />
          Agregar perfil
        </Button>
      </div>

      <CreateBillingProfileSheet
        open={createSheetOpen}
        onOpenChange={setCreateSheetOpen}
      />

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-foreground">
          Perfiles guardados
        </h2>
        {profiles.length === 0 ? (
          <div className="mt-1 rounded-2xl border-2 border-dashed border-primary/30 bg-muted/30 px-6 py-8 text-center">
            <p className="text-sm font-medium text-muted-foreground">
              Aún no tienes perfiles de facturación
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              Crea un perfil con razón social, NIT y correo para reutilizarlo al
              registrar movimientos y pedir facturas electrónicas sin buscar
              datos.
            </p>
            <Button
              type="button"
              className="mt-4"
              onClick={() => setCreateSheetOpen(true)}
            >
              <PlusCircle className="size-4" />
              Crear primer perfil
            </Button>
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {profiles.map((profile) => (
              <li key={profile.id}>
                <BillingProfileCard profile={profile} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

type BillingProfileCardProps = {
  profile: BillingProfile;
};

function BillingProfileCard({ profile }: BillingProfileCardProps) {
  const [state, formAction, isPending] = useActionState(
    updateBillingProfileAction,
    initialUpdateState
  );
  const [quickViewOpen, setQuickViewOpen] = useState(false);

  const currentLabel = state.submittedValues?.label ?? profile.label;
  const currentRazon =
    state.submittedValues?.razonSocial ?? profile.razonSocial;
  const currentNit = state.submittedValues?.nit ?? profile.nit;
  const currentEmail =
    state.submittedValues?.billingEmail ?? profile.billingEmail;

  return (
    <>
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
              Perfil de facturación
            </p>
            <p className="mt-1 truncate text-sm font-semibold text-foreground">
              {currentLabel}
            </p>
            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
              {currentRazon}
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="whitespace-nowrap"
              onClick={() => setQuickViewOpen(true)}
            >
              Vista rápida
            </Button>
          </div>
        </div>

        <form
          action={formAction}
          className="flex flex-1 flex-col gap-3 border-t border-border/60 pt-3"
        >
          <input type="hidden" name="id" value={profile.id} />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`label-${profile.id}`}>Nombre corto</Label>
              <Input
                id={`label-${profile.id}`}
                name="label"
                defaultValue={currentLabel}
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`nit-${profile.id}`}>NIT</Label>
              <Input
                id={`nit-${profile.id}`}
                name="nit"
                defaultValue={currentNit}
                required
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`razon-${profile.id}`}>Razón social</Label>
              <Input
                id={`razon-${profile.id}`}
                name="razonSocial"
                defaultValue={currentRazon}
                required
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`email-${profile.id}`}>
                Correo de facturación
              </Label>
              <Input
                id={`email-${profile.id}`}
                name="billingEmail"
                type="email"
                defaultValue={currentEmail}
                required
              />
            </div>
          </div>
          {state.formError && !state.success && (
            <Alert variant="destructive">
              <AlertDescription>{state.formError}</AlertDescription>
            </Alert>
          )}
          <div className="mt-1 flex items-center justify-between gap-2">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                >
                  Eliminar
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>¿Eliminar este perfil?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Este perfil dejará de estar disponible al registrar
                    movimientos. No afectará movimientos ya guardados.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={async () => {
                      const res = await deleteBillingProfileAction(profile.id);
                      if (!res.success && res.formError) {
                        toast.error(res.formError);
                      }
                    }}
                  >
                    Eliminar
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            <Button type="submit" size="sm" disabled={isPending}>
              {isPending ? "Guardando…" : "Guardar cambios"}
            </Button>
          </div>
        </form>
      </div>

      <Sheet open={quickViewOpen} onOpenChange={setQuickViewOpen}>
        <SheetContent
          side="bottom"
          className="flex flex-col gap-4 sm:mx-auto sm:max-w-xl sm:rounded-t-2xl"
        >
          <SheetHeader>
            <SheetTitle>Perfil de facturación</SheetTitle>
            <SheetDescription>
              Muestra estos datos en caja o en la tienda para solicitar la
              factura electrónica.
            </SheetDescription>
          </SheetHeader>
          <div className="space-y-3 px-1 pt-1 pb-4 text-sm">
            <div>
              <p className="text-xs tracking-wide text-muted-foreground uppercase">
                Nombre corto
              </p>
              <p className="text-base font-semibold text-foreground">
                {currentLabel}
              </p>
            </div>
            <div>
              <p className="text-xs tracking-wide text-muted-foreground uppercase">
                Razón social
              </p>
              <p className="text-sm text-foreground">{currentRazon}</p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <p className="text-xs tracking-wide text-muted-foreground uppercase">
                  NIT
                </p>
                <p className="font-mono text-sm text-foreground">
                  {currentNit}
                </p>
              </div>
              <div>
                <p className="text-xs tracking-wide text-muted-foreground uppercase">
                  Correo de facturación
                </p>
                <p className="text-sm break-all text-foreground">
                  {currentEmail}
                </p>
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
