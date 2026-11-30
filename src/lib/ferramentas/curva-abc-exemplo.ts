/* Exemplo fictício de almoxarifado industrial (matéria-prima, consumíveis,
   EPI, manutenção, reposição e embalagem), no formato de uma cópia do Excel em
   português: colunas separadas por tabulação e vírgula decimal. Os números
   servem para mostrar a conta; não são de nenhuma empresa. */

const LINHAS: [string, string, string, string, string][] = [
  ["MP-001", "Chapa de aço SAE 1020 3 mm (kg)", "48000", "7,85", "6200"],
  ["MP-002", "Chapa de aço SAE 1045 6 mm (kg)", "21000", "9,40", "5100"],
  ["MP-003", 'Barra redonda SAE 4140 2" (kg)', "6500", "14,20", "3900"],
  ["MP-004", "Tinta epóxi cinza (galão 3,6 L)", "620", "189,00", "140"],
  ["MP-005", 'Tubo de aço carbono 2" (m)', "3100", "42,50", "260"],
  ["CO-010", "Arame MIG ER70S-6 1,2 mm (kg)", "4200", "16,90", "380"],
  ["CO-011", "Gás de solda mistura 80/20 (cilindro)", "310", "230,00", "18"],
  ["CO-012", 'Disco de corte 7" (un)', "5400", "9,80", "900"],
  ["CO-013", 'Disco flap 4.1/2" (un)', "3800", "7,40", "2600"],
  ["CO-014", "Eletrodo E7018 3,25 mm (kg)", "1500", "24,00", "420"],
  ["CO-015", "Óleo hidráulico ISO 68 (L)", "2400", "18,60", "600"],
  ["CO-016", "Graxa de lítio EP2 (kg)", "380", "32,00", "95"],
  ["CO-017", "Fluido de corte solúvel (L)", "900", "21,50", "120"],
  ["CO-018", "Lixa d'água grana 220 (folha)", "6000", "2,10", "4100"],
  ["EPI-020", "Luva de vaqueta (par)", "2900", "14,50", "380"],
  ["EPI-021", "Protetor auricular plug (par)", "7200", "1,15", "1500"],
  ["EPI-022", "Óculos de proteção incolor (un)", "960", "8,90", "210"],
  ["EPI-023", "Botina de segurança (par)", "240", "98,00", "160"],
  ["MA-030", "Rolamento 6205 2RS (un)", "180", "28,00", "60"],
  ["MA-031", "Rolamento 6310 ZZ (un)", "64", "112,00", "30"],
  ["MA-032", "Correia em V B-54 (un)", "120", "46,00", "40"],
  ["MA-033", "Correia sincronizadora HTD 8M (un)", "18", "310,00", "6"],
  ["MA-034", "Retentor 45x62x8 (un)", "140", "12,40", "220"],
  ["MA-035", "Filtro de óleo hidráulico (un)", "48", "165,00", "12"],
  ["MA-036", "Filtro de ar do compressor (un)", "24", "290,00", "10"],
  ["MA-037", "Contator 32 A 220 V (un)", "22", "185,00", "8"],
  ["MA-038", "Sensor indutivo M18 (un)", "30", "142,00", "9"],
  ["MA-039", 'Mangueira hidráulica 1/2" (m)', "160", "38,00", "45"],
  ["MA-040", "Parafuso sextavado M12x40 (cento)", "85", "46,00", "30"],
  ["MA-041", "Porca sextavada M12 (cento)", "70", "18,00", "40"],
  ["MA-042", 'Arruela lisa 1/2" (cento)', "60", "9,50", "110"],
  ["MA-043", "Bucha de bronze 50 mm (un)", "0", "86,00", "24"],
  ["RP-050", "Motor elétrico 15 cv, reserva (un)", "0", "6.800,00", "1"],
  ["RP-051", "Redutor de velocidade 1:20 (un)", "0", "9.200,00", "1"],
  ["RP-052", "Inversor de frequência 10 cv (un)", "0", "4.300,00", "2"],
  ["RP-053", "Cilindro pneumático 80x200 (un)", "0", "1.250,00", "3"],
  ["RP-054", "Chapa inox 304 2 mm, sobra de projeto (kg)", "0", "32,00", "410"],
  ["EM-060", "Pallet de madeira PBR (un)", "1400", "48,00", "90"],
  ["EM-061", "Filme stretch 500 mm (rolo)", "520", "52,00", "60"],
  ["EM-062", "Fita de arquear PET 16 mm (rolo)", "140", "198,00", "18"],
  ["EM-063", "Etiqueta térmica 100x50 (rolo)", "300", "26,00", "45"],
];

export const EXEMPLO_DE_PLANILHA = [
  ["Código", "Descrição", "Consumo 12 meses", "Custo unitário (R$)", "Saldo atual"],
  ...LINHAS,
]
  .map((l) => l.join("\t"))
  .join("\n");
