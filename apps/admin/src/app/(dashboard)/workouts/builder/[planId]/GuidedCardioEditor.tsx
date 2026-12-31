"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Equal, Plus, Trash2 } from "lucide-react";
import {
  MAX_CARDIO_MINUTES,
  MAX_CARDIO_STEPS,
  cardioParts,
  cardioProblem,
  nextCardioStep,
  type CardioDirection,
  type CardioStep,
  type GuidedCardio,
} from "@tiagolifestyle/shared";

interface GuidedCardioEditorProps {
  value: GuidedCardio | null;
  onChange: (value: GuidedCardio) => void;
  // Devolve a mensagem a mostrar, ou null se o coach cancelou.
  onCopyToOtherWeeks: () => Promise<string | null>;
}

const DIRECTIONS: { value: CardioDirection; label: string; Icon: typeof ArrowUp }[] = [
  { value: "up", label: "Sobe", Icon: ArrowUp },
  { value: "same", label: "Igual", Icon: Equal },
  { value: "down", label: "Desce", Icon: ArrowDown },
];

export function cardioProblemText(steps: CardioStep[]): string | null {
  const problem = cardioProblem(steps);
  if (!problem) return null;
  return `Parte ${problem.index + 1}: o minuto final tem de ser maior do que ${problem.start} (e no máximo ${MAX_CARDIO_MINUTES}).`;
}

// Cardio guiado da passadeira: uma linha por parte. Num ecrã largo cabe tudo numa linha.
export function GuidedCardioEditor({ value, onChange, onCopyToOtherWeeks }: GuidedCardioEditorProps) {
  const [copying, setCopying] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const enabled = value?.enabled ?? false;
  const steps = value?.steps ?? [];
  const parts = cardioParts(steps);
  const problem = cardioProblemText(steps);
  const total = steps[steps.length - 1]?.end ?? 0;

  function change(next: CardioStep[]) {
    setMessage(null);
    onChange({ enabled, steps: next });
  }

  function update(index: number, patch: Partial<CardioStep>) {
    change(steps.map((step, i) => (i === index ? { ...step, ...patch } : step)));
  }

  async function handleCopy() {
    setCopying(true);
    setMessage(await onCopyToOtherWeeks());
    setCopying(false);
  }

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4">
      <div className="flex items-center gap-2.5">
        <span className="text-sm font-semibold text-foreground">Cardio guiado</span>
        {enabled && !problem && (
          <span className="text-xs text-muted">
            {total} min · {steps.length} {steps.length === 1 ? "parte" : "partes"}
          </span>
        )}
        <span className="flex-1" />
        <span className="text-xs text-muted">{enabled ? "Ligado" : "Desligado"}</span>
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          aria-label="Cardio guiado"
          onClick={() => {
            setMessage(null);
            onChange({ enabled: !enabled, steps: steps.length > 0 ? steps : [nextCardioStep([])] });
          }}
          className={`relative h-6 w-[42px] rounded-full transition ${enabled ? "bg-accent" : "bg-border"}`}
        >
          <span
            className={`absolute top-[3px] h-[18px] w-[18px] rounded-full transition-all ${
              enabled ? "left-[21px] bg-background" : "left-[3px] bg-muted"
            }`}
          />
        </button>
      </div>

      {enabled && (
        <>
          {!problem && (
            <div className="flex gap-1">
              {parts.map((part) => (
                <div key={part.start} style={{ flex: part.end - part.start }}>
                  <div className="h-2 rounded-full bg-accent" />
                  <span className="text-[11px] text-muted">{part.start}</span>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-col">
            <div className={`hidden pb-2 ${wideRow}`}>
              <span />
              <span className={labelClass}>Minutos</span>
              <span className={labelClass}>Velocidade</span>
              <span className={labelClass}>Inclinação</span>
              <span className={labelClass}>RPE</span>
              <span />
            </div>
            {parts.map((part, index) => (
              <div key={index} className={`flex flex-col gap-3 border-t border-border py-3 ${wideRow}`}>
                <div className="flex items-end gap-3 min-[1720px]:contents">
                  <span className="flex h-9 min-w-3 items-center text-sm font-bold text-accent min-[1720px]:order-1">{index + 1}</span>
                  <Field label="Minutos" className="min-[1720px]:order-2">
                    <NumberInput
                      label={`Parte ${index + 1}: do minuto`}
                      value={part.start}
                      disabled={index === 0}
                      onChange={(minute) => update(index - 1, { end: minute ?? 0 })}
                      className="w-[58px]"
                    />
                    <span className="text-xs text-muted">até</span>
                    <NumberInput
                      label={`Parte ${index + 1}: até ao minuto`}
                      value={part.end || null}
                      onChange={(minute) => update(index, { end: minute ?? 0 })}
                      className="w-[58px]"
                    />
                  </Field>
                  <span className="flex-1 min-[1720px]:hidden" />
                  <Field label="RPE" className="min-[1720px]:order-5">
                    <NumberInput
                      label={`Parte ${index + 1}: RPE`}
                      value={part.rpe}
                      onChange={(rpe) => update(index, { rpe })}
                      className="w-16"
                    />
                  </Field>
                  <button
                    type="button"
                    onClick={() => change(steps.filter((_, i) => i !== index))}
                    disabled={steps.length === 1}
                    title="Eliminar parte"
                    className="flex h-9 items-center text-muted hover:text-danger disabled:opacity-30 min-[1720px]:order-6"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-3 min-[1720px]:contents">
                  <Field label="Velocidade" className="min-[1720px]:order-3">
                    <Direction
                      label={`Parte ${index + 1}: velocidade`}
                      first={index === 0}
                      value={part.speed}
                      onChange={(speed) => update(index, { speed })}
                    />
                    <NumberInput
                      label={`Parte ${index + 1}: km/h`}
                      value={part.kmh}
                      unit="km/h"
                      step={0.1}
                      onChange={(kmh) => update(index, { kmh })}
                      className="w-[78px]"
                    />
                  </Field>
                  <Field label="Inclinação" className="min-[1720px]:order-4">
                    <Direction
                      label={`Parte ${index + 1}: inclinação`}
                      first={index === 0}
                      value={part.incline}
                      onChange={(incline) => update(index, { incline })}
                    />
                    <NumberInput
                      label={`Parte ${index + 1}: inclinação em %`}
                      value={part.percent}
                      unit="%"
                      step={0.5}
                      onChange={(percent) => update(index, { percent })}
                      className="w-[66px]"
                    />
                  </Field>
                </div>
              </div>
            ))}
          </div>

          {problem && <p className="text-xs text-danger">{problem}</p>}

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => change([...steps, nextCardioStep(steps)])}
              disabled={steps.length >= MAX_CARDIO_STEPS}
              className="flex items-center gap-1.5 rounded-xl border border-accent px-4 py-2 text-sm font-semibold text-accent hover:bg-surface-elevated disabled:opacity-50"
            >
              <Plus size={14} /> Adicionar mudança
            </button>
            <button
              type="button"
              onClick={handleCopy}
              disabled={copying || !!problem}
              className="rounded-xl border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-surface-elevated disabled:opacity-50"
            >
              {copying ? "A copiar…" : "Copiar para outras semanas"}
            </button>
            {message && <span className="text-xs text-muted">{message}</span>}
          </div>
        </>
      )}
    </div>
  );
}

const labelClass = "text-[10px] uppercase tracking-wide text-muted";
const wideRow =
  "min-[1720px]:grid min-[1720px]:grid-cols-[22px_146px_308px_296px_64px_18px] min-[1720px]:items-center min-[1720px]:gap-4";

function Field({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={`flex flex-col gap-1 ${className ?? ""}`}>
      <span className={`${labelClass} min-[1720px]:hidden`}>{label}</span>
      <div className="flex items-center gap-1.5">{children}</div>
    </div>
  );
}

function Direction({
  label,
  first,
  value,
  onChange,
}: {
  label: string;
  first: boolean;
  value: CardioDirection;
  onChange: (value: CardioDirection) => void;
}) {
  if (first) return <span className="flex h-9 w-[222px] items-center text-xs text-muted">Começa</span>;
  return (
    <div role="group" aria-label={label} className="flex w-[222px] overflow-hidden rounded-xl border border-border bg-surface-elevated">
      {DIRECTIONS.map(({ value: option, label: text, Icon }) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          onClick={() => onChange(option)}
          className={`flex h-[34px] flex-1 items-center justify-center gap-1 text-xs font-semibold ${
            value === option ? "bg-accent text-background" : "text-muted hover:text-foreground"
          }`}
        >
          <Icon size={13} /> {text}
        </button>
      ))}
    </div>
  );
}

function NumberInput({
  label,
  value,
  unit,
  step = 1,
  disabled,
  onChange,
  className,
}: {
  label: string;
  value: number | null;
  unit?: string;
  step?: number;
  disabled?: boolean;
  onChange: (value: number | null) => void;
  className: string;
}) {
  return (
    <span
      className={`flex h-9 items-center gap-1 rounded-xl border border-border bg-surface-elevated px-2.5 focus-within:border-accent ${className}`}
    >
      <input
        type="number"
        min={0}
        step={step}
        aria-label={label}
        disabled={disabled}
        value={value ?? ""}
        placeholder="—"
        onChange={(e) => onChange(e.target.value === "" ? null : Math.max(0, Number(e.target.value)))}
        className="w-full min-w-0 bg-transparent text-sm text-foreground outline-none [appearance:textfield] disabled:text-muted [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      {unit && <span className="text-[11px] text-muted">{unit}</span>}
    </span>
  );
}
