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

export function testNotification(locale: Locale) {
  const bodies: Record<Locale, string> = {
    pt: "As notificações estão a funcionar ✅",
    es: "Las notificaciones funcionan ✅",
    en: "Notifications are working ✅",
  };
  return { title: "TiagoLifeStyle", body: bodies[locale] };
}
