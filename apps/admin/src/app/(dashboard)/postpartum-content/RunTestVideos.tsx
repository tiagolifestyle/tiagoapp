"use client";

import { useEffect, useState } from "react";
import { RUN_TESTS, type RunTestKey, type RunTestVideo } from "@tiagolifestyle/shared";
import { createBrowserSupabaseClient } from "@/lib/supabase/browser";
import { RUN_TEST_LABELS } from "../clients/[id]/tabs/RunClearance";

type Urls = Partial<Record<RunTestKey, string>>;

// Os 7 testes são sempre os mesmos: aqui só se põe o vídeo de cada um.
export function RunTestVideos() {
  const [saved, setSaved] = useState<Urls | null>(null);
  const [urls, setUrls] = useState<Urls>({});
  const [busy, setBusy] = useState<RunTestKey | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    createBrowserSupabaseClient()
      .from("run_test_videos")
      .select("*")
      .then(({ data, error: loadError }) => {
        if (loadError) {
          setError("Não foi possível carregar os vídeos. Atualiza a página.");
          return;
        }
        const loaded = Object.fromEntries(((data ?? []) as RunTestVideo[]).map((video) => [video.test, video.video_url]));
        setSaved(loaded);
        setUrls(loaded);
      });
  }, []);

  async function handleSave(test: RunTestKey) {
    const url = (urls[test] ?? "").trim();
    setBusy(test);
    setError(null);
    const table = createBrowserSupabaseClient().from("run_test_videos");
    const { error: saveError } = url ? await table.upsert({ test, video_url: url }, { onConflict: "test" }) : await table.delete().eq("test", test);
    setBusy(null);
    if (saveError) {
      setError("Não foi possível guardar. Tenta outra vez.");
      return;
    }
    setUrls((prev) => ({ ...prev, [test]: url }));
    setSaved((prev) => ({ ...prev, [test]: url }));
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted">
        Os 7 testes de &quot;Pronta para correr?&quot;. Cola o link do YouTube: o vídeo abre dentro da app. Sem vídeo, a cliente vê só a explicação escrita.
      </p>
      {error && <p className="text-sm text-danger">{error}</p>}
      {RUN_TESTS.map((test, index) => {
        const changed = (urls[test] ?? "").trim() !== (saved?.[test] ?? "");
        return (
          <div key={test} className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5 sm:flex-row sm:items-center">
            <p className="flex-1 font-medium text-foreground">
              <span className="mr-2 text-accent">{index + 1}</span>
              {RUN_TEST_LABELS[test]}
              {saved?.[test] && <span className="ml-2 text-xs text-accent">Tem vídeo</span>}
            </p>
            <input
              value={urls[test] ?? ""}
              onChange={(event) => setUrls((prev) => ({ ...prev, [test]: event.target.value }))}
              placeholder="https://youtu.be/…"
              aria-label={`Vídeo: ${RUN_TEST_LABELS[test]}`}
              disabled={saved == null}
              className="w-full rounded-xl border border-border bg-surface-elevated px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent sm:w-80"
            />
            <button
              onClick={() => handleSave(test)}
              disabled={saved == null || !changed || busy === test}
              className="rounded-2xl bg-accent px-5 py-2.5 text-sm font-semibold text-background hover:opacity-90 disabled:opacity-40"
            >
              {busy === test ? "A guardar…" : "Guardar"}
            </button>
          </div>
        );
      })}
    </div>
  );
}
