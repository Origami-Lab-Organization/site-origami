/* Inventário de estoque: acuracidade e checklist. Funções puras, testadas em
   inventario.test.ts.

   Método (o mesmo explicado na página /kit-da-fabrica/inventario-de-estoque):
   - acuracidade por item  = (itens contados − itens fora da tolerância) ÷ itens contados
   - acuracidade por valor = 1 − (soma das divergências em R$, em módulo) ÷ valor no sistema
     dos itens contados. Em módulo: sobra num item não compensa falta em outro.
   As duas juntas dizem onde está o erro: por valor abaixo de por item indica
   divergência concentrada em item caro; o contrário, muitos erros pequenos em
   itens baratos, típicos de processo (baixa não lançada, unidade, endereço). */

export type Valor = number | "";

export type EntradaAcuracidade = {
  itensContados: Valor;
  /** Itens cuja contagem final ficou fora da tolerância definida pela empresa. */
  itensDivergentes: Valor;
  /** Valor no sistema dos itens contados (R$). */
  valorSistema: Valor;
  /** Soma das divergências em R$, em módulo (falta e sobra somam). */
  valorDivergencia: Valor;
};

export type OndeEstaOErro = "itens-caros" | "itens-baratos" | "espalhado";

export type ResultadoAcuracidade =
  | {
      ok: true;
      porItem: number;
      itensCertos: number;
      /** null quando o valor no sistema não foi informado. */
      porValor: number | null;
      /** A divergência em R$ passou do valor no sistema: a conta por valor vai a 0. */
      divergenciaAcimaDoValor: boolean;
      onde: OndeEstaOErro | null;
    }
  | { ok: false; problema: string };

export const EXEMPLO_ACURACIDADE: EntradaAcuracidade = {
  itensContados: 400,
  itensDivergentes: 36,
  valorSistema: 1_200_000,
  valorDivergencia: 150_000,
};

function n(v: Valor): number {
  return typeof v === "number" && Number.isFinite(v) ? v : 0;
}

/** Diferença de pontos percentuais a partir da qual uma das leituras pesa mais. */
const MARGEM_DA_LEITURA = 0.02;

export function ondeEstaOErro(porItem: number, porValor: number | null): OndeEstaOErro | null {
  if (porValor === null) return null;
  if (porValor < porItem - MARGEM_DA_LEITURA) return "itens-caros";
  if (porItem < porValor - MARGEM_DA_LEITURA) return "itens-baratos";
  return "espalhado";
}

function problemaDaEntrada(e: EntradaAcuracidade): string | null {
  const contados = n(e.itensContados);
  const divergentes = n(e.itensDivergentes);
  if (contados <= 0) return "Informe quantos itens foram contados.";
  if (!Number.isInteger(contados) || !Number.isInteger(divergentes)) return "Itens contados e divergentes são quantidades inteiras de itens (códigos), não de peças.";
  if (divergentes < 0 || divergentes > contados) return "Os itens fora da tolerância precisam estar entre zero e o total de itens contados.";
  if (n(e.valorSistema) < 0 || n(e.valorDivergencia) < 0) return "Valores em reais não podem ser negativos. A divergência entra em módulo: falta e sobra somam.";
  return null;
}

export function porValor(valorSistema: number, valorDivergencia: number): { taxa: number | null; acima: boolean } {
  if (valorSistema <= 0) return { taxa: null, acima: false };
  const taxa = 1 - valorDivergencia / valorSistema;
  return { taxa: Math.max(0, taxa), acima: taxa < 0 };
}

export function calcularAcuracidade(e: EntradaAcuracidade): ResultadoAcuracidade {
  const problema = problemaDaEntrada(e);
  if (problema) return { ok: false, problema };
  const contados = n(e.itensContados);
  const itensCertos = contados - n(e.itensDivergentes);
  const porItem = itensCertos / contados;
  const valor = porValor(n(e.valorSistema), n(e.valorDivergencia));
  return {
    ok: true,
    porItem,
    itensCertos,
    porValor: valor.taxa,
    divergenciaAcimaDoValor: valor.acima,
    onde: ondeEstaOErro(porItem, valor.taxa),
  };
}

/** Faixa da acuracidade para a medição (o valor exato não sai do navegador). */
export function faixaDeAcuracidade(taxa: number): string {
  if (taxa < 0.8) return "ate-80";
  if (taxa < 0.9) return "80-90";
  if (taxa < 0.95) return "90-95";
  if (taxa < 0.98) return "95-98";
  return "98+";
}

export function porcentagem(v: number): string {
  return `${(v * 100).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;
}

/* ---------------------------------------------------------------- checklist */

export type EtapaDoChecklist = { id: "antes" | "durante" | "depois"; titulo: string; quando: string; itens: string[] };

/** Quantos itens de cada etapa aparecem antes do contato. */
export const ITENS_ABERTOS_POR_ETAPA = 3;

export const CHECKLIST: EtapaDoChecklist[] = [
  {
    id: "antes",
    titulo: "Antes da contagem",
    quando: "Duas a três semanas antes",
    itens: [
      "Definir com a contabilidade e o fiscal a data e o horário de corte: a partir de quando nada entra nem sai sem registro à parte.",
      "Lançar no sistema todas as notas de entrada, requisições, devoluções e apontamentos pendentes até o corte.",
      "Emitir as listas de contagem por endereço, sem o saldo do sistema (contagem cega).",
      "Arrumar e endereçar o almoxarifado: cada item no seu local, etiqueta legível, sucata, rejeitado e obsoleto separados e identificados.",
      "Separar o que é de terceiros no seu estoque (consignação, beneficiamento, conserto) e listar o que é seu e está com terceiros: o Bloco H da EFD separa propriedade e posse.",
      "Definir a tolerância de divergência por classe (A, B e C) e quem aprova cada ajuste.",
      "Montar as duplas de contagem e um coordenador por área; combinar unidades de medida e conversões (kg, metro, peça, caixa).",
      "Conferir balanças, trenas e contadores que serão usados na contagem.",
      "Decidir como contar o material em processo: ordens abertas, peças entre operações e itens já requisitados para a produção.",
    ],
  },
  {
    id: "durante",
    titulo: "Durante a contagem",
    quando: "No dia do corte",
    itens: [
      "Parar as movimentações; o que for inevitável vai num registro à parte, com horário e responsável.",
      "Fazer a primeira contagem cega por endereço, anotando quantidade e unidade.",
      "Marcar o que já foi contado, para não contar duas vezes nem esquecer um endereço.",
      "Comparar com o sistema só depois da primeira contagem; o que ficou fora da tolerância vai para a segunda contagem, feita por outra dupla.",
      "Chamar o coordenador quando a primeira e a segunda contagem não baterem entre si.",
      "Registrar à parte itens avariados, sem identificação ou parados há muito tempo, para a análise de baixa.",
    ],
  },
  {
    id: "depois",
    titulo: "Depois da contagem",
    quando: "Na semana seguinte",
    itens: [
      "Investigar a causa das maiores divergências em reais antes de ajustar: nota não lançada, consumo não baixado, unidade trocada, item no endereço errado.",
      "Aprovar e lançar os ajustes no sistema com o motivo de cada um.",
      "Entregar à contabilidade o inventário valorizado e as diferenças: é a base do fechamento e do Bloco H da EFD de fevereiro.",
      "Calcular a acuracidade por item e por valor e guardar como linha de base do ano.",
      "Liberar as movimentações e avisar compras, produção e expedição.",
      "Montar o plano de inventário rotativo do ano seguinte pela curva ABC, para não depender só da contagem anual.",
    ],
  },
];

export function itensAbertos(etapa: EtapaDoChecklist): string[] {
  return etapa.itens.slice(0, ITENS_ABERTOS_POR_ETAPA);
}

export function itensBloqueados(etapa: EtapaDoChecklist): string[] {
  return etapa.itens.slice(ITENS_ABERTOS_POR_ETAPA);
}

export function totalDeItensDoChecklist(): number {
  return CHECKLIST.reduce((s, e) => s + e.itens.length, 0);
}
