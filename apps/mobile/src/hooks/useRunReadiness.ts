import { useCallback, useEffect, useState } from "react";
import {
  RUN_TESTS,
  todayDate,
  type RunAnswers,
  type RunReadinessTest,
  type RunTestKey,
  type RunTestVideo,
} from "@tiagolifestyle/shared";
import { supabase } from "@/lib/supabase";

// "Pronta para correr?": os testes já feitos e o vídeo de cada teste (só os que o coach já pôs).
export function useRunReadiness(clientId: string | undefined) {
  const [tests, setTests] = useState<RunReadinessTest[]>([]);
  const [videos, setVideos] = useState<Partial<Record<RunTestKey, string>>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  const refresh = useCallback(async () => {
    if (!clientId) return;
    const [testsResult, videosResult] = await Promise.all([
      supabase
        .from("run_readiness_tests")
        .select("*")
        .eq("client_id", clientId)
        .order("tested_on", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(20),
      supabase.from("run_test_videos").select("*"),
    ]);
    setLoadFailed(testsResult.error != null);
    if (testsResult.data) setTests(testsResult.data as RunReadinessTest[]);
    if (videosResult.data) {
      setVideos(Object.fromEntries((videosResult.data as RunTestVideo[]).map((video) => [video.test, video.video_url])));
    }
    setIsLoading(false);
  }, [clientId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // O resultado (cor) vem calculado da base de dados. Devolve true quando ficou guardado.
  async function save(answers: RunAnswers): Promise<boolean> {
    if (!clientId) return false;
    const values = Object.fromEntries(RUN_TESTS.map((test) => [test, answers[test] ?? null]));
    const { error } = await supabase.from("run_readiness_tests").insert({ client_id: clientId, tested_on: todayDate(), ...values });
    if (error) return false;
    await refresh();
    return true;
  }

  return { tests, videos, isLoading, loadFailed, save };
}
