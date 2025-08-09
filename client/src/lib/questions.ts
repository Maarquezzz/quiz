export interface Question {
  question: string;
  options: string[];
  answer: number;
}

export const questionsUnder30: Question[] = [
  {
    question: "1. Uma notícia viral no TikTok ou Instagram sem fonte confiável deve ser:",
    options: ["Compartilhada imediatamente", "Verificada antes de repostar", "Ignorada sempre", "Comentada sem verificar"],
    answer: 1
  },
  {
    question: "2. Influenciadores digitais que promovem teorias conspiratórias geralmente:",
    options: ["Baseiam-se em evidências científicas", "Usam linguagem emocional e alarmista", "Citam fontes acadêmicas", "Apresentam dados verificáveis"],
    answer: 1
  },
  {
    question: "3. Ao ver um meme político nas redes sociais, você deve:",
    options: ["Compartilhar se concorda", "Verificar os fatos apresentados", "Assumir que é verdade", "Adicionar sua opinião"],
    answer: 1
  },
  {
    question: "4. Uma característica comum de fake news em redes sociais é:",
    options: ["Links para sites oficiais", "Títulos extremamente emocionais", "Datas específicas", "Autores identificados"],
    answer: 1
  },
  {
    question: "5. Antes de compartilhar uma informação sobre saúde vista no Instagram, você deve:",
    options: ["Confiar na fonte se tem muitos seguidores", "Buscar confirmação em sites médicos confiáveis", "Compartilhar se parece verdadeiro", "Consultar apenas outros influenciadores"],
    answer: 1
  }
];

export const questionsOver30: Question[] = [
  {
    question: "1. Uma mensagem de WhatsApp sobre política sem identificação da fonte é:",
    options: ["Sempre confiável se vem de conhecido", "Suspeita e precisa ser verificada", "Verdadeira por estar no WhatsApp", "Deve ser encaminhada rapidamente"],
    answer: 1
  },
  {
    question: "2. E-mails que prometem 'informações que a mídia esconde' geralmente são:",
    options: ["Fontes alternativas confiáveis", "Tentativas de desinformação", "Jornalismo independente", "Informações privilegiadas"],
    answer: 1
  },
  {
    question: "3. Ao receber uma corrente no WhatsApp sobre saúde, você deve:",
    options: ["Encaminhar para proteger os amigos", "Verificar com profissionais de saúde", "Confiar se vem de familiar", "Compartilhar se faz sentido"],
    answer: 1
  },
  {
    question: "4. Notícias com títulos como 'URGENTE' ou 'BOMBA' em maiúsculas são:",
    options: ["Mais importantes e verdadeiras", "Táticas para chamar atenção", "Sinais de jornalismo sério", "Informações prioritárias"],
    answer: 1
  },
  {
    question: "5. Para verificar uma informação recebida por e-mail, você deve:",
    options: ["Confiar no remetente", "Buscar em sites de verificação de fatos", "Perguntar para vizinhos", "Assumir que é verdade"],
    answer: 1
  }
];
