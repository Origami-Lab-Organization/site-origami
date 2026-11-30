/* Contato do lead: e-mail e WhatsApp, os dois obrigatórios (decisão comercial de
   30/11/2026: lead sem os dois não é trabalhado). As mesmas regras valem no
   navegador (antes de enviar) e no servidor (validação do lead). */

export const EMAIL = /^[^\s@<>()[\],;:"]+@[^\s@<>()[\],;:"]+\.[a-z]{2,}$/i;

export function emailValido(valor: string): boolean {
  return EMAIL.test(valor.trim());
}

/** Telefone com DDD: 10 ou 11 dígitos, ou 12 a 13 com o 55 do país. */
export function telefoneValido(valor: string): boolean {
  const digitos = valor.replace(/\D/g, "");
  if (digitos.length === 10 || digitos.length === 11) return true;
  return (digitos.length === 12 || digitos.length === 13) && digitos.startsWith("55");
}

export type ProblemaDeContato = "falta-email" | "email" | "falta-telefone" | "telefone";

/** Todos os problemas, na ordem dos campos. Vazio quando e-mail e WhatsApp são válidos. */
export function problemasDeContato(email: string, telefone: string): ProblemaDeContato[] {
  const e = email.trim();
  const t = telefone.trim();
  const problemas: ProblemaDeContato[] = [];
  if (!e) problemas.push("falta-email");
  else if (!emailValido(e)) problemas.push("email");
  if (!t) problemas.push("falta-telefone");
  else if (!telefoneValido(t)) problemas.push("telefone");
  return problemas;
}

/** O primeiro problema, para o aviso do formulário; null quando o contato está completo. */
export function problemaDeContato(email: string, telefone: string): ProblemaDeContato | null {
  return problemasDeContato(email, telefone)[0] ?? null;
}
