"use client";

import { useActionState } from "react";
import type { BillingProfile } from "@/prisma/generated/client/client";
import {
  createBillingProfileAction,
  updateBillingProfileAction,
  deleteBillingProfileAction,
  type CreateBillingProfileState,
  type UpdateBillingProfileState,
} from "@/app/actions/billing-profiles";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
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

type BillingProfilesPageProps = {
  profiles: BillingProfile[];
};

const initialCreateState: CreateBillingProfileState = {
  success: false,
};

const initialUpdateState: UpdateBillingProfileState = {
  success: false,
};

export function BillingProfilesPage({ profiles }: BillingProfilesPageProps) {
  const [createState, createAction, createPending] = useActionState(
    createBillingProfileAction,
    initialCreateState
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-foreground">Datos de facturación</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Guarda los datos fiscales de tus empresas o clientes para pedir facturas
            electrónicas sin buscarlos cada vez.
          </p>
        </div>
      </div>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
        <h2 className="text-sm font-semibold text-foreground">
          Nuevo perfil de facturación
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Usa nombres cortos que reconozcas fácil, por ejemplo “Mi empresa” o
          “Cliente ACME”.
        </p>
        <form
          action={createAction}
          className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2"
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="billing-label">Nombre corto</Label>
            <Input
              id="billing-label"
              name="label"
              placeholder="Ej. Mi empresa"
              defaultValue={createState.submittedValues?.label}
              required
            />
            {createState.fieldErrors?.label && (
              <p className="text-xs text-destructive">
                {createState.fieldErrors.label.join(", ")}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="billing-razonSocial">Razón social</Label>
            <Input
              id="billing-razonSocial"
              name="razonSocial"
              placeholder="Nombre legal completo"
              defaultValue={createState.submittedValues?.razonSocial}
              required
            />
            {createState.fieldErrors?.razonSocial && (
              <p className="text-xs text-destructive">
                {createState.fieldErrors.razonSocial.join(", ")}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="billing-nit">NIT</Label>
            <Input
              id="billing-nit"
              name="nit"
              placeholder="Ej. 900.123.456-7"
              defaultValue={createState.submittedValues?.nit}
              required
            />
            {createState.fieldErrors?.nit && (
              <p className="text-xs text-destructive">
                {createState.fieldErrors.nit.join(", ")}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="billing-email">Correo de facturación</Label>
            <Input
              id="billing-email"
              name="billingEmail"
              type="email"
              placeholder="facturacion@empresa.com"
              defaultValue={createState.submittedValues?.billingEmail}
              required
            />
            {createState.fieldErrors?.billingEmail && (
              <p className="text-xs text-destructive">
                {createState.fieldErrors.billingEmail.join(", ")}
              </p>
            )}
          </div>
          {createState.formError && !createState.success && (
            <p className="col-span-full text-xs text-destructive">
              {createState.formError}
            </p>
          )}
          <div className="col-span-full flex justify-end">
            <Button type="submit" disabled={createPending}>
              {createPending ? "Guardando…" : "Guardar perfil"}
            </Button>
          </div>
        </form>
      </section>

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
              registrar movimientos y pedir facturas electrónicas sin buscar datos.
            </p>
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

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm">
      <form action={formAction} className="flex flex-1 flex-col gap-3">
        <input type="hidden" name="id" value={profile.id} />
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`label-${profile.id}`}>Nombre corto</Label>
          <Input
            id={`label-${profile.id}`}
            name="label"
            defaultValue={state.submittedValues?.label ?? profile.label}
            required
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`razon-${profile.id}`}>Razón social</Label>
          <Input
            id={`razon-${profile.id}`}
            name="razonSocial"
            defaultValue={state.submittedValues?.razonSocial ?? profile.razonSocial}
            required
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`nit-${profile.id}`}>NIT</Label>
          <Input
            id={`nit-${profile.id}`}
            name="nit"
            defaultValue={state.submittedValues?.nit ?? profile.nit}
            required
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`email-${profile.id}`}>Correo de facturación</Label>
          <Input
            id={`email-${profile.id}`}
            name="billingEmail"
            type="email"
            defaultValue={
              state.submittedValues?.billingEmail ?? profile.billingEmail
            }
            required
          />
        </div>
        {state.formError && !state.success && (
          <p className="text-xs text-destructive">{state.formError}</p>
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
                  Este perfil dejará de estar disponible al registrar movimientos.
                  No afectará movimientos ya guardados.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction
                  onClick={async () => {
                    const res = await deleteBillingProfileAction(profile.id);
                    if (!res.success && res.formError) {
                      alert(res.formError);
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
  );
}

