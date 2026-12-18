import { useMemo, useState } from "react";
import { View, Text, FlatList, KeyboardAvoidingView, Platform, Pressable, Modal } from "react-native";
import { useTranslation } from "react-i18next";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import type { Message } from "@tiagolifestyle/shared";
import { useAuth } from "@/context/AuthContext";
import { THEME_VARS, useTheme } from "@/context/ThemeContext";
import { useConversation } from "@/hooks/useConversation";
import { TextField } from "@/components/TextField";
import { Button } from "@/components/Button";

export default function CoachScreen() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { profile } = useAuth();
  const { messages, hasOlder, loadOlder, sendMessage, editMessage, deleteMessage } = useConversation(profile?.id);
  const [draft, setDraft] = useState("");
  // Mensagem própria tocada (abre o menu Editar / Apagar) e passo de confirmação do apagar.
  const [selected, setSelected] = useState<Message | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editing, setEditing] = useState<Message | null>(null);
  const newestFirst = useMemo(() => [...messages].reverse(), [messages]);

  function closeMenu() {
    setSelected(null);
    setConfirmDelete(false);
  }

  function startEdit(message: Message) {
    closeMenu();
    setEditing(message);
    setDraft(message.body);
  }

  function cancelEdit() {
    setEditing(null);
    setDraft("");
  }

  async function handleSend() {
    const text = draft;
    if (editing) {
      const id = editing.id;
      setEditing(null);
      setDraft("");
      await editMessage(id, text);
      return;
    }
    setDraft("");
    await sendMessage(text);
  }

  async function handleDelete() {
    if (!selected) return;
    const id = selected.id;
    closeMenu();
    if (editing?.id === id) cancelEdit();
    await deleteMessage(id);
  }

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <Text className="mt-4 px-5 text-2xl font-semibold text-foreground">{t("dashboard.coachMessages")}</Text>

      {/* Lista invertida: abre na mensagem mais recente (em baixo). As conversas curtas ficam em cima, como antes. */}
      <FlatList
        className="flex-1 px-5"
        contentContainerClassName="grow justify-end py-2.5"
        data={newestFirst}
        inverted
        keyExtractor={(item) => item.id}
        ListFooterComponent={
          hasOlder ? (
            <Pressable
              onPress={loadOlder}
              className="my-1.5 flex-row items-center gap-1.5 self-center rounded-full border border-accent px-4 py-2 active:opacity-70"
            >
              <Ionicons name="chevron-up" size={14} color="#C9A227" />
              <Text className="text-xs font-semibold text-accent">{t("chat.loadOlder")}</Text>
            </Pressable>
          ) : null
        }
        renderItem={({ item }) => {
          const isMine = item.sender_id === profile?.id;
          // Espaço entre mensagens dentro de cada linha (e não com "gap"), para a roda do rato chegar ao topo no computador.
          return (
            <View className="py-1.5">
              <Pressable
                disabled={!isMine}
                onPress={() => setSelected(item)}
                onLongPress={() => setSelected(item)}
                className={`max-w-[80%] rounded-2xl px-4 py-3 ${isMine ? "self-end bg-accent active:opacity-80" : "self-start bg-surface"} ${
                  editing?.id === item.id ? "opacity-60" : ""
                }`}
              >
                <Text className={isMine ? "text-background" : "text-foreground"}>{item.body}</Text>
                {item.edited_at ? (
                  <Text
                    className={`mt-0.5 text-right text-[11px] ${isMine ? "text-background" : "text-muted"}`}
                    style={isMine ? { opacity: 0.7 } : undefined}
                  >
                    {t("chat.edited")}
                  </Text>
                ) : null}
              </Pressable>
            </View>
          );
        }}
      />

      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}>
        {editing ? (
          <View className="flex-row items-center gap-2 border-t border-border px-5 pt-3">
            <Ionicons name="pencil" size={14} color="#C9A227" />
            <Text className="flex-1 text-xs font-semibold text-accent">{t("chat.editing")}</Text>
            <Pressable onPress={cancelEdit} hitSlop={8}>
              <Text className="text-xs font-semibold text-muted">{t("chat.cancel")}</Text>
            </Pressable>
          </View>
        ) : null}
        <View className={`flex-row items-end gap-3 px-5 py-4 ${editing ? "" : "border-t border-border"}`}>
          <View className="flex-1">
            <TextField label="" placeholder="…" value={draft} onChangeText={setDraft} />
          </View>
          <Button label={t("common.save")} onPress={handleSend} />
        </View>
      </KeyboardAvoidingView>

      <Modal visible={selected !== null} transparent animationType="fade" onRequestClose={closeMenu}>
        <Pressable className="flex-1 justify-end bg-black/70" style={THEME_VARS[theme]} onPress={closeMenu}>
          <Pressable className="gap-2 rounded-t-3xl bg-surface p-5 pb-8" onPress={() => {}}>
            <View className="mb-2 h-1.5 w-10 self-center rounded-full bg-border" />
            {selected ? (
              <View className="mb-1 self-end rounded-2xl bg-accent px-4 py-3" style={{ maxWidth: "85%" }}>
                <Text className="text-background" numberOfLines={4}>
                  {selected.body}
                </Text>
              </View>
            ) : null}

            {confirmDelete ? (
              <>
                <Text className="mt-2 text-lg font-semibold text-foreground">{t("chat.deleteTitle")}</Text>
                <Text className="text-sm text-muted">{t("chat.deleteText")}</Text>
                <Pressable
                  onPress={handleDelete}
                  className="mt-2 h-12 flex-row items-center justify-center gap-2 rounded-2xl bg-danger active:opacity-80"
                >
                  <Ionicons name="trash-outline" size={18} color="#FFFFFF" />
                  <Text className="text-base font-semibold text-white">{t("chat.delete")}</Text>
                </Pressable>
              </>
            ) : (
              <>
                <Pressable
                  onPress={() => selected && startEdit(selected)}
                  className="h-12 flex-row items-center gap-3 rounded-2xl bg-surface-elevated px-4 active:opacity-80"
                >
                  <Ionicons name="pencil" size={18} color="#C9A227" />
                  <Text className="text-base font-semibold text-foreground">{t("chat.edit")}</Text>
                </Pressable>
                <Pressable
                  onPress={() => setConfirmDelete(true)}
                  className="h-12 flex-row items-center gap-3 rounded-2xl bg-surface-elevated px-4 active:opacity-80"
                >
                  <Ionicons name="trash-outline" size={18} color="#E0574C" />
                  <Text className="text-base font-semibold" style={{ color: "#E0574C" }}>
                    {t("chat.delete")}
                  </Text>
                </Pressable>
              </>
            )}
            <Pressable
              onPress={closeMenu}
              className="h-12 items-center justify-center rounded-2xl border-[1.5px] border-accent active:opacity-70"
            >
              <Text className="text-base font-bold text-accent">{t("chat.cancel")}</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}
