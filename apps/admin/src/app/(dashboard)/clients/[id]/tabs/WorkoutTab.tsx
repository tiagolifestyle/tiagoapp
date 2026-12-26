"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import type { WorkoutPlan } from "@tiagolifestyle/shared";
import { createBrowserSupabaseClient } from "@/lib/supabase/browser";
import { Card } from "@/components/Card";
import { RunClearanceStrip } from "./RunClearance";
import { StatusBadge } from "@/components/StatusBadge";

function localToday() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function formatShortDate(isoDate: string) {
  const [, month, day] = isoDate.split("-");
  return `${day}/${month}`;
}

export function WorkoutTab({ clientId, onOpenPostpartum }: { clientId: string; onOpenPostpartum: () => void }) {
  const router = useRouter();
  const [plans, setPlans] = useState<WorkoutPlan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const supabase = createBrowserSupabaseClient();
    supabase
      .from("workout_plans")
      .select("*")
      .eq("client_id", clientId)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setPlans((data ?? []) as WorkoutPlan[]);
        setIsLoading(false);
      });
  }, [clientId]);

  async function handleCreatePlan() {
    setCreating(true);
    const supabase = createBrowserSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { data: plan, error } = await supabase
      .from("workout_plans")
      .insert({
        client_id: clientId,
        name: "Novo plano",
        status: "draft",
        created_by: user?.id,
      })
      .select()
      .single();

    setCreating(false);
    if (!error && plan) router.push(`/workouts/builder/${plan.id}`);
  }

  async function handleDeletePlan(plan: WorkoutPlan) {
    if (!confirm(`Eliminar o plano "${plan.name}"? Esta ação não pode ser desfeita.`)) return;
    const supabase = createBrowserSupabaseClient();
    const { error } = await supabase.from("workout_plans").delete().eq("id", plan.id);
    if (!error) setPlans((prev) => prev.filter((p) => p.id !== plan.id));
  }

  const today = localToday();
  // Mesma regra da app do cliente: a versão mais alta, não arquivada, cujas datas incluem hoje.
  const currentWeekPlanId = plans
    .filter((p) => p.status !== "archived" && p.start_date && p.end_date && p.start_date <= today && today <= p.end_date)
    .sort((a, b) => b.version - a.version)[0]?.id;

  return (
    <div className="flex flex-col gap-4">
      <RunClearanceStrip clientId={clientId} onOpen={onOpenPostpartum} />

      <button
        onClick={handleCreatePlan}
        disabled={creating}
        className="flex w-fit items-center gap-2 rounded-2xl bg-accent px-5 py-2.5 text-sm font-semibold text-background hover:opacity-90 disabled:opacity-50"
      >
        <Plus size={16} />
        {creating ? "A criar…" : "Criar novo plano"}
      </button>

      {!isLoading && plans.length === 0 && (
        <Card>
          <p className="text-sm text-muted">Este cliente ainda não tem nenhum plano de treino.</p>
        </Card>
      )}

      <div className="flex flex-col gap-3">
        {plans.map((plan) => {
          const isCurrentWeek = plan.id === currentWeekPlanId;
          return (
            <div
              key={plan.id}
              className={`flex items-center justify-between rounded-2xl border bg-surface p-5 transition hover:bg-surface-elevated ${
                isCurrentWeek ? "border-accent" : "border-border"
              }`}
            >
              <a href={`/workouts/builder/${plan.id}`} className="flex-1">
                <p className="flex flex-wrap items-center gap-2 font-medium text-foreground">
                  {plan.name}
                  {isCurrentWeek && (
                    <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent">
                      Esta semana
                    </span>
                  )}
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  {plan.start_date && plan.end_date && (
                    <span className={isCurrentWeek ? "font-semibold text-accent" : "font-medium text-foreground"}>
                      {formatShortDate(plan.start_date)} → {formatShortDate(plan.end_date)} ·{" "}
                    </span>
                  )}
                  v{plan.version} · criado em {new Date(plan.created_at).toLocaleDateString("pt-PT")}
                </p>
              </a>
              <div className="flex items-center gap-4">
                <StatusBadge status={plan.status} />
                <button
                  onClick={() => handleDeletePlan(plan)}
                  className="text-muted hover:text-danger"
                  title="Eliminar plano"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
