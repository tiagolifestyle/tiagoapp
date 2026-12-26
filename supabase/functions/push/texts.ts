// Textos das notificações. O cliente recebe na língua da app; o coach recebe em português.

export type Locale = "pt" | "es" | "en";

export const COACH_WHATSAPP = "351966530401";

export function pickLocale(value: string | null | undefined): Locale {
  return value === "es" || value === "en" ? value : "pt";
}

export function renewalForClient(locale: Locale, daysLeft: number) {
  const titles: Record<Locale, string> = {
    pt:
      daysLeft <= 0
        ? "O teu plano termina hoje 💪"
        : daysLeft === 1
          ? "Falta 1 dia para o teu plano terminar 💪"
          : `Faltam ${daysLeft} dias para o teu plano terminar 💪`,
    es:
      daysLeft <= 0
        ? "Tu plan termina hoy 💪"
        : daysLeft === 1
          ? "Falta 1 día para que termine tu plan 💪"
          : `Faltan ${daysLeft} días para que termine tu plan 💪`,
    en:
      daysLeft <= 0
        ? "Your plan ends today 💪"
        : daysLeft === 1
          ? "1 day left on your plan 💪"
          : `${daysLeft} days left on your plan 💪`,
  };
  const bodies: Record<Locale, string> = {
    pt: "Renova já para não perderes o acesso à app.",
    es: "Renueva ya para no perder el acceso a la app.",
    en: "Renew now so you don't lose access to the app.",
  };
  const renew: Record<Locale, string> = { pt: "Renovar", es: "Renovar", en: "Renew" };
  const whatsappText: Record<Locale, string> = {
    pt: "Olá Tiago, quero renovar o meu plano!",
    es: "¡Hola Tiago, quiero renovar mi plan!",
    en: "Hi Tiago, I'd like to renew my plan!",
  };
  return {
    title: titles[locale],
    body: bodies[locale],
    renewLabel: renew[locale],
    whatsappUrl: `https://wa.me/${COACH_WHATSAPP}?text=${encodeURIComponent(whatsappText[locale])}`,
  };
}

// "do Miguel" / "da Cláudia" / "de …" conforme o sexo na ficha do cliente.
function ofName(name: string, sex: string | null) {
  return `${sex === "female" ? "da" : sex === "male" ? "do" : "de"} ${name}`;
}

export function renewalForCoach(name: string, sex: string | null, endDate: string, daysLeft: number) {
  const [, month, day] = endDate.split("-");
  const when =
    daysLeft <= 0 ? "termina hoje" : daysLeft === 1 ? "termina amanhã" : `termina a ${day}/${month} (faltam ${daysLeft} dias)`;
  return {
    title: "Plano a terminar ⏳",
    body: `O plano ${ofName(name, sex)} ${when}.`,
  };
}

export function messageForClient(locale: Locale, senderFirstName: string) {
  const bodies: Record<Locale, string> = {
    pt: `Tens uma mensagem nova do ${senderFirstName}`,
    es: `Tienes un mensaje nuevo de ${senderFirstName}`,
    en: `You have a new message from ${senderFirstName}`,
  };
  return { title: "TiagoLifeStyle", body: bodies[locale] };
}

export function messageForCoach(clientName: string) {
  return { title: `Nova mensagem de ${clientName}`, body: "Toca para abrir a conversa." };
}

export function newAccountForCoach(name: string) {
  return { title: `🆕 Nova conta: ${name}`, body: "Está à espera de ativação. Toca para abrir a ficha no admin." };
}

const VACCINE_LOCALES: Record<Locale, string> = { pt: "pt-PT", es: "es-ES", en: "en-GB" };

// "💉 Faltam 3 dias para a vacina" + "Vacina dos 4 meses: terça, 29 dez às 10:30."
export function vaccineForClient(
  locale: Locale,
  vaccine: { name: string; dueDate: string; dueTime: string | null; daysLeft: number; babyName: string | null }
) {
  const { daysLeft } = vaccine;
  const titles: Record<Locale, string> = {
    pt:
      daysLeft <= 0
        ? "💉 A vacina é hoje"
        : daysLeft === 1
          ? "💉 A vacina é amanhã"
          : `💉 Faltam ${daysLeft} dias para a vacina`,
    es:
      daysLeft <= 0
        ? "💉 La vacuna es hoy"
        : daysLeft === 1
          ? "💉 La vacuna es mañana"
          : `💉 Faltan ${daysLeft} días para la vacuna`,
    en:
      daysLeft <= 0
        ? "💉 The vaccine is today"
        : daysLeft === 1
          ? "💉 The vaccine is tomorrow"
          : `💉 ${daysLeft} days until the vaccine`,
  };
  const date = new Date(`${vaccine.dueDate}T12:00:00Z`);
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(VACCINE_LOCALES[locale], { timeZone: "UTC", ...options }).format(date).replace(".", "");
  const weekday = part({ weekday: "long" }).replace("-feira", "");
  const day = `${weekday}, ${date.getUTCDate()} ${part({ month: "short" })}`;
  const time = vaccine.dueTime?.slice(0, 5) ?? null;
  const at: Record<Locale, string> = { pt: "às", es: "a las", en: "at" };
  const who = vaccine.babyName ? `${vaccine.babyName} · ` : "";
  return { title: titles[locale], body: `${who}${vaccine.name}: ${day}${time ? ` ${at[locale]} ${time}` : ""}.` };
}

// Sem pormenores de saúde no ecrã bloqueado: as respostas veem-se na ficha.
export function wellbeingRedForCoach(name: string) {
  return { title: `🔴 ${name} não está bem hoje`, body: "Toca para ver a resposta na ficha, em Pós-parto." };
}

export type PostpartumAlertKind = "run" | "pelvic" | "diastasis" | "scar";

// Também sem pormenores de saúde: diz só onde ver.
export function postpartumAlertForCoach(kind: PostpartumAlertKind, name: string) {
  const titles: Record<PostpartumAlertKind, string> = {
    run: `🔴 ${name} ainda não pode correr`,
    pelvic: `⚠️ ${name}: vê o Soalho Pélvico`,
    diastasis: `⚠️ ${name}: vê a Diástase`,
    scar: `⚠️ ${name}: vê a Cicatriz`,
  };
  return { title: titles[kind], body: "Toca para ver a resposta na ficha, em Pós-parto." };
}

export function testNotification(locale: Locale) {
  const bodies: Record<Locale, string> = {
    pt: "As notificações estão a funcionar ✅",
    es: "Las notificaciones funcionan ✅",
    en: "Notifications are working ✅",
  };
  return { title: "TiagoLifeStyle", body: bodies[locale] };
}
