import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { router } from "expo-router";
import type { Session } from "@supabase/supabase-js";
import { disableWebPush, type Profile } from "@tiagolifestyle/shared";
import { supabase } from "@/lib/supabase";
import i18n from "@/lib/i18n";

// Endereço público da app do cliente — usado para o Supabase saber para
// onde reencaminhar depois do clique no link de recuperação de password.
const RESET_PASSWORD_REDIRECT_URL = "https://tiagolifestyle-app.vercel.app/login";

interface AuthContextValue {
  session: Session | null;
  profile: Profile | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (fullName: string, email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: string | null }>;
  updatePassword: (password: string) => Promise<{ error: string | null }>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setIsLoading(false);
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession);
      if (event === "PASSWORD_RECOVERY") {
        router.replace("/reset-password");
      }
    });

    return () => subscription.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session?.user) {
      setProfile(null);
      return;
    }

    let isCancelled = false;

    supabase
      .from("profiles")
      .select("*")
      .eq("id", session.user.id)
      .single()
      .then(({ data }) => {
        if (!isCancelled) setProfile(data as Profile | null);
      });

    return () => {
      isCancelled = true;
    };
  }, [session?.user]);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      profile,
      isLoading,
      signIn: async (email, password) => {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        return { error: error?.message ?? null };
      },
      signUp: async (fullName, email, password) => {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              role: "client",
              full_name: fullName,
              locale: i18n.language,
            },
          },
        });
        return { error: error?.message ?? null };
      },
      signOut: async () => {
        // Este telemóvel deixa de receber notificações desta conta.
        await disableWebPush();
        await supabase.auth.signOut();
      },
      resetPassword: async (email) => {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: RESET_PASSWORD_REDIRECT_URL,
        });
        return { error: error?.message ?? null };
      },
      updatePassword: async (password) => {
        const { error } = await supabase.auth.updateUser({ password });
        return { error: error?.message ?? null };
      },
    }),
    [session, profile, isLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth deve ser usado dentro de <AuthProvider>");
  return context;
}
