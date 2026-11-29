# Documento de Histórias de Usuário (User Stories)

> **Sistema de Gestão e Análise de Projetos Elétricos**  
> Especificação detalhada de requisitos, regras de negócio e critérios de aceitação (BDD) para o fluxo de submissão, cálculo normativo e auditoria técnica.

---

## Tabela de Conteúdos

1. [Visão Geral e Matriz de Rastreabilidade](#visão-geral-e-matriz-de-rastreabilidade)
2. [US01: Acompanhamento de Projetos e Status](#us01-acompanhamento-de-projetos-e-status)
3. [US02: Configuração Inicial dos Parâmetros da Edificação](#us02-configuração-inicial-dos-parâmetros-da-edificação)
4. [US03: Cadastro e Validação em Tempo Real de Unidades Consumidoras](#us03-cadastro-e-validação-em-tempo-real-de-unidades-consumidoras)
5. [US04: Conferência do Cálculo Passo a Passo da Demanda](#us04-conferência-do-cálculo-passo-a-passo-da-demanda)
6. [US05: Geração de Memorial e Envio do Projeto](#us05-geração-de-memorial-e-envio-do-projeto)
7. [US06: Fila de Análise Técnica Priorizada](#us06-fila-de-análise-técnica-priorizada)
8. [US07: Auditoria de Memória e Registro Pontual de Apontamentos](#us07-auditoria-de-memória-e-registro-pontual-de-apontamentos)
9. [US08: Linha do Tempo e Histórico do Protocolo](#us08-linha-do-tempo-e-histórico-do-protocolo)
10. [US09: Correção de Apontamentos e Reenvio com Versionamento](#us09-correção-de-apontamentos-e-reenvio-com-versionamento)
11. [US10: Cadastro e Perfil do Projetista](#us10-cadastro-e-perfil-do-projetista)
12. [US11: Gestão de Usuários](#us11-gestão-de-usuários)
13. [US12: Detalhe do Projeto e Histórico de Tratamento](#us12-detalhe-do-projeto-e-histórico-de-tratamento)
14. [US13: Versão Congelada do Envio](#us13-versão-congelada-do-envio)
15. [US14: Notificações no Sistema](#us14-notificações-no-sistema)
16. [US15: Prazos de Análise e Validade da Aprovação](#us15-prazos-de-análise-e-validade-da-aprovação)
17. [US16: Painel do Projetista](#us16-painel-do-projetista)
18. [US17: Painel do Analista](#us17-painel-do-analista)
19. [US18: Filtros e Ordenação das Listagens](#us18-filtros-e-ordenação-das-listagens)
20. [US19: Exportação em Planilha](#us19-exportação-em-planilha)
21. [US20: Exclusão de Projeto em Rascunho](#us20-exclusão-de-projeto-em-rascunho)
22. [US23: Distribuição da Fila de Análise](#us23-distribuição-da-fila-de-análise)
23. [US24: Painel do Administrador](#us24-painel-do-administrador)

---

## Visão Geral e Matriz de Rastreabilidade

| ID | Título da História | Persona / Papel | Prioridade | Sprint |
| :--- | :--- | :--- | :---: | :---: |
| **US01** | [Acompanhamento de Projetos e Status](#us01-acompanhamento-de-projetos-e-status) | Projetista Externo | `Alta` | `Sprint 1` |
| **US02** | [Configuração Inicial dos Parâmetros da Edificação](#us02-configuração-inicial-dos-parâmetros-da-edificação) | Projetista Externo | `Alta` | `Sprint 1` |
| **US03** | [Cadastro e Validação em Tempo Real de Unidades Consumidoras](#us03-cadastro-e-validação-em-tempo-real-de-unidades-consumidoras) | Projetista Externo | `Alta` | `Sprint 2` |
| **US04** | [Conferência do Cálculo Passo a Passo da Demanda](#us04-conferência-do-cálculo-passo-a-passo-da-demanda) | Projetista Externo | `Alta` | `Sprint 2` |
| **US05** | [Geração de Memorial e Envio do Projeto](#us05-geração-de-memorial-e-envio-do-projeto) | Projetista Externo | `Alta` | `Sprint 3` |
| **US06** | [Fila de Análise Técnica Priorizada](#us06-fila-de-análise-técnica-priorizada) | Analista da Concessionária | `Alta` | `Sprint 3` |
| **US07** | [Auditoria de Memória e Registro Pontual de Apontamentos](#us07-auditoria-de-memória-e-registro-pontual-de-apontamentos) | Analista da Concessionária | `Alta` | `Sprint 4` |
| **US08** | [Linha do Tempo e Histórico do Protocolo](#us08-linha-do-tempo-e-histórico-do-protocolo) | Analista da Concessionária | `Média` | `Sprint 6` |
| **US09** | [Correção de Apontamentos e Reenvio com Versionamento](#us09-correção-de-apontamentos-e-reenvio-com-versionamento) | Projetista Externo | `Alta` | `Sprint 5` |
| **US10** | [Cadastro e Perfil do Projetista](#us10-cadastro-e-perfil-do-projetista) | Projetista Externo | `Média` | `Sprint 6` |
| **US11** | [Gestão de Usuários](#us11-gestão-de-usuários) | Administrador da Neoenergia | `Média` | `Sprint 6` |
| **US12** | [Detalhe do Projeto e Histórico de Tratamento](#us12-detalhe-do-projeto-e-histórico-de-tratamento) | Projetista Externo | `Alta` | `Sprint 6` |
| **US13** | [Versão Congelada do Envio](#us13-versão-congelada-do-envio) | Analista da Concessionária | `Média` | `Sprint 8` |
| **US14** | [Notificações no Sistema](#us14-notificações-no-sistema) | Projetista e Analista | `Média` | `Sprint 8` |
| **US15** | [Prazos de Análise e Validade da Aprovação](#us15-prazos-de-análise-e-validade-da-aprovação) | Analista da Concessionária | `Média` | `Sprint 9` |
| **US16** | [Painel do Projetista](#us16-painel-do-projetista) | Projetista Externo | `Média` | `Sprint 7` |
| **US17** | [Painel do Analista](#us17-painel-do-analista) | Analista da Concessionária | `Média` | `Sprint 9` |
| **US18** | [Filtros e Ordenação das Listagens](#us18-filtros-e-ordenação-das-listagens) | Projetista e Analista | `Alta` | `Sprint 5` |
| **US19** | [Exportação em Planilha](#us19-exportação-em-planilha) | Projetista e Analista | `Baixa` | `Sprint 9` |
| **US20** | [Exclusão de Projeto em Rascunho](#us20-exclusão-de-projeto-em-rascunho) | Projetista Externo | `Média` | `Sprint 4` |
| **US23** | [Distribuição da Fila de Análise](#us23-distribuição-da-fila-de-análise) | Administrador da Neoenergia | `Média` | `Sprint 8` |
| **US24** | [Painel do Administrador](#us24-painel-do-administrador) | Administrador da Neoenergia | `Média` | `Sprint 9` |

---

## US01: Acompanhamento de Projetos e Status

`US01` `Prioridade: Alta` `Sprint 1`

### Descrição
Painel de gestão centralizada para acompanhamento, filtragem e consulta do status de tramitação dos projetos elétricos submetidos.

### User Story
> **Como** projetista externo,  
> **Quero** acompanhar todos os meus projetos e o status de cada um em um painel centralizado,  
> **Para que** eu saiba quais exigem ação sem depender de e-mail ou telefone.

### Conversação (Regras de Negócio e Interface)
A listagem deve apresentar:
- Nome do projeto
- Endereço
- Quantidade de UCs
- Demanda calculada
- Status
- Data da última atualização

A barra superior deve contar com filtros por situação (**Todos**, **Rascunho**, **Aguardando envio**, **Em análise**, **Reprovado** e **Aprovado**) exibindo a contagem numérica de cada estado. Para projetos reprovados, deve haver o atalho direto `"Ver apontamentos"`.

### Confirmação (Critérios de Aceite - BDD)

#### Cenário 1 (Positivo): Visualizar Projetos com Apontamentos de Reprovação
- **Dado** que o projetista está autenticado na tela "Meus Projetos"
- **Quando** clica no filtro "Reprovado"
- **Então** o sistema exibe apenas os projetos reprovados
- **E** apresenta a quantidade de pendências de cada um com o link "Ver apontamentos".

#### Cenário 2 (Negativo): Busca por Projeto Inexistente
- **Dado** que o projetista está na tela "Meus Projetos"
- **Quando** digita um nome ou protocolo inexistente no campo de busca
- **Então** a tabela não retorna registros e exibe a mensagem *"Nenhum projeto encontrado para os critérios informados"*.

### Checklist de Implementação
- [ ] Filtrar projetos por status exibindo os contadores numéricos de cada situação
- [ ] Exibir atalho "Ver apontamentos" para redirecionar projetos reprovados

---

## US02: Configuração Inicial dos Parâmetros da Edificação

`US02` `Prioridade: Alta` `Sprint 1`

### Descrição
Formulário de parametrização técnica e identificação predial para seleção e aplicação automatizada das normas vigentes da concessionária.

### User Story
> **Como** projetista externo,  
> **Quero** informar os parâmetros da edificação uma única vez,  
> **Para que** o próprio sistema determine automaticamente a norma e as tabelas aplicadas ao cálculo, eliminando divergências de interpretação.

### Conversação (Regras de Negócio e Interface)
O formulário recolhe dados de:
- **Identificação:** nome, CEP, UF, município e endereço
- **Parâmetros técnicos:** tipo de edificação, pavimentos, tensão, tipo de ligação e padrão de entrada

O CEP é consultado no ViaCEP e preenche UF, município e logradouro com bairro; o projetista completa o número. O município vem da lista do IBGE gravada no sistema, com busca. Só entra endereço da área atendida pela Neoenergia Pernambuco: os 185 municípios de Pernambuco e Pedras de Fogo (PB). O CEP precisa estar na faixa da UF escolhida. Se o CEP não for encontrado ou o ViaCEP estiver fora do ar, o projetista escolhe UF e município na mão.

O sistema bloqueia a seleção manual da norma e atribui automaticamente as normas aplicáveis a partir dos parâmetros informados. O método se divide entre duas normas da Neoenergia Pernambuco, revisadas de forma independente. O projeto registra as duas revisões aplicadas:

- **DIS-NOR-053 REV 06**: estrutura do cálculo e método da área útil. O tipo de edificação define o método pelos itens 6.22 a 6.25.
- **DIS-NOR-030 REV 07**: método da carga instalada, item 6.27.

O tipo de ligação é monofásico ou trifásico: em Pernambuco e na área atendida da Paraíba não se usa ligação bifásica (validação com a cliente em 29/10).

O sistema não importa planilhas: os dados são informados no próprio formulário.

> Detalhamento do método e das tabelas em [`../tecnico/fontes-normativas.md`](../tecnico/fontes-normativas.md) e [`../tecnico/engine-calculo.md`](../tecnico/engine-calculo.md).

### Confirmação (Critérios de Aceite - BDD)

#### Cenário 1 (Positivo): Seleção Automática da Norma Regulamentadora
- **Dado** que o projetista está na etapa "Dados da edificação"
- **Quando** preenche os parâmetros técnicos selecionando tipo "Residencial multifamiliar", tensão "380/220 V" e padrão "Coletivo"
- **Então** o sistema define e exibe automaticamente o campo "Norma aplicável: DIS-NOR-053 REV 06 e DIS-NOR-030 REV 07"
- **E** habilita o botão "Avançar".

#### Cenário 2 (Negativo): Avanço Bloqueado por Campos Obrigatórios Não Preenchidos
- **Dado** que o projetista iniciou um novo projeto
- **Quando** tenta avançar sem informar o "Tipo de edificação" ou "Padrão de entrada"
- **Então** o avanço para a etapa 2 é bloqueado
- **E** os campos obrigatórios vazios são destacados com mensagens de validação.

### Checklist de Implementação
- [ ] Definir norma aplicável automaticamente a partir dos parâmetros técnicos
- [ ] Bloquear o avanço caso existam campos obrigatórios não preenchidos
- [ ] Preencher o endereço pelo CEP e recusar endereço fora da área atendida

---

## US03: Cadastro e Validação em Tempo Real de Unidades Consumidoras

`US03` `Prioridade: Alta` `Sprint 2`

### Descrição
Interface de agrupamento de cargas por tipologia com motor de validação assíncrono para captura preventiva de erros normativos.

### User Story
> **Como** projetista externo,  
> **Quero** cadastrar as unidades consumidoras agrupadas por tipo e receber validações técnicas instantâneas,  
> **Para que** eu possa corrigir inconsistências antes da submissão formal.

### Conversação (Regras de Negócio e Interface)
Permite adicionar UCs agrupadas (apartamentos, áreas comuns, recarga de veículo elétrico), informadas no próprio sistema, sem importação de planilha. O sistema aplica a tabela normativa respectiva a cada grupo (Tabela 3, Tabela 5, Tabela 6) e exibe um painel de validação em tempo real, bloqueando o avanço e sinalizando pendências críticas (ex.: motores acima de 5 CV sem fator de partida ou falta de indicação de gerenciamento de carga veicular).

Ao salvar um grupo novo, o sistema abre o grupo para o projetista informar as cargas.

**Apartamentos** (validação com a cliente em 29/10):
- Cada grupo de apartamentos tem a sua ligação, monofásica ou trifásica. Um edifício pode ter os dois tipos, e um bloco pode ter apartamentos com áreas úteis diferentes, um grupo para cada
- Apartamento monofásico informa a carga instalada total. Apartamento trifásico detalha as cargas por tipo, como a área comum
- O sistema calcula a demanda individual de cada apartamento pelo método da carga instalada (DIS-NOR-053, item 6.22.3) e recusa como baixa tensão a unidade acima de 75 kW

### Confirmação (Critérios de Aceite - BDD)

#### Cenário 1 (Positivo): Cadastro de Grupos de UCs sem Inconsistências
- **Dado** que o projetista está na etapa "Unidades consumidoras"
- **Quando** adiciona os grupos de UCs com todas as cargas e fatores em conformidade
- **Então** cada grupo da tabela recebe o status "Validado"
- **E** o botão "Calcular demanda" fica ativo para prosseguir.

#### Cenário 2 (Negativo): Inconsistência Técnica ou Pendência Bloqueia o Cálculo
- **Dado** que o projetista possui grupos com dados pendentes de validação técnica ou confirmação de potência
- **Quando** visualiza o painel de validação em tempo real
- **Então** os grupos recebem o status "Revisar" ou "Falta dado"
- **E** o botão "Calcular demanda" permanece desabilitado até a regularização pelos atalhos de ação ("Corrigir agora" ou "Informar dado").

### Checklist de Implementação
- [ ] Validar regras técnicas e normativas em tempo real durante o preenchimento
- [ ] Bloquear o cálculo de demanda enquanto houver grupos com pendência ("Falta dado")

---

## US04: Conferência do Cálculo Passo a Passo da Demanda

`US04` `Prioridade: Alta` `Sprint 2`

### Descrição
Detalhamento transparente da memória de cálculo de demanda, exibindo fórmulas, critérios normativos aplicados e dimensionamento elétrico geral.

### User Story
> **Como** projetista externo,  
> **Quero** visualizar a memória de cálculo de demanda detalhada passo a passo com a regra normativa usada,  
> **Para que** eu possa auditar o dimensionamento e sustentá-lo tecnicamente.

### Conversação (Regras de Negócio e Interface)
A tela divide o cálculo em 6 etapas visíveis, na notação do Anexo I da DIS-NOR-053. Cada parcela é expressa em kVA, com o fator de potência definido pela DIS-NOR-030. Não há etapa de conversão:
1. `Drf`: demanda das unidades residenciais (Quadros 35, 36 e 37)
2. `Ds`: demanda das áreas comuns (DIS-NOR-030, item 6.27)
3. `Dc`: demanda das cargas comerciais (DIS-NOR-030, item 6.27)
4. `Dve`: demanda da recarga de veículos elétricos (Quadro 33)
5. `Ded`: demanda total da edificação, com o mínimo por tensão (Tabelas 1 e 2)
6. `Dind`: demanda individual dos apartamentos (DIS-NOR-053, item 6.22.3), fora da soma de `Ded`. Mostra a maior demanda trifásica em kVA; só com apartamentos monofásicos, a categoria sai da carga instalada (DIS-NOR-030, item 6.28.1)

Ao lado, exibe o painel de rastreabilidade técnica com:
- Demanda calculada (kVA)
- Mínimo por tensão (kVA)
- Tensão de fornecimento
- Corrente projetada (A)
- Padrão de entrada
- Proteção geral (disjuntor)
- Seção do ramal de entrada

**Revisão da norma:** o protocolo usa as revisões das tabelas vigentes na data do primeiro envio, mesmo que uma tabela seja atualizada enquanto ele tramita; o reenvio recalcula com as mesmas revisões. No rascunho, uma revisão nova deixa o cálculo desatualizado, com aviso da tabela que mudou (validação com a cliente em 29/10).

### Confirmação (Critérios de Aceite - BDD)

#### Cenário 1 (Positivo): Visualização Completa da Memória de Cálculo
- **Dado** que todas as UCs foram validadas na etapa anterior
- **Quando** o projetista acessa a etapa "Cálculo de demanda"
- **Então** o sistema exibe o painel consolidado com a Demanda Total em kVA (ex.: 165,0 kVA) e as 6 etapas abertas com suas respectivas fórmulas
- **E** habilita o botão "Gerar memorial".

#### Cenário 2 (Positivo/Navegação): Retornar para Ajuste sem Perda de Dados
- **Dado** que o projetista está conferindo o cálculo na etapa 3
- **Quando** clica no botão "Voltar" para alterar a quantidade de UCs
- **Então** o sistema retorna à etapa 2 mantendo os dados preenchidos anteriormente para edição.

### Checklist de Implementação
- [x] Exibir memória de cálculo aberta em 6 etapas com fórmulas e referências normativas
- [x] Apresentar dados de rastreabilidade elétrica (demanda, disjuntor e ramal)

---

## US05: Geração de Memorial e Envio do Projeto

`US05` `Prioridade: Alta` `Sprint 3`

### Descrição
Geração automatizada do memorial descritivo padronizado em formato concessionária acompanhado de checklist de conformidade documental pré-envio na etapa unificada de Memorial e Envio.

### User Story
> **Como** projetista externo,  
> **Quero** gerar o memorial descritivo padronizado no formato da Neoenergia e validar o checklist documental,  
> **Para que** a submissão ocorra sem risco de reprovação por documentação incompleta.

### Conversação (Regras de Negócio e Interface)
O sistema compila e apresenta o preview do memorial descritivo em PDF na etapa unificada de Memorial e Envio, com opção de download em PDF. A exportação em planilha fica na [US19](#us19-exportação-em-planilha).  
Apresenta a seção **"Checagem antes do envio"**, exigindo a confirmação dos dados, UCs, cálculo e o anexo obrigatório dos arquivos técnicos:
- ART (Anotação de Responsabilidade Técnica)
- Diagrama unifilar
- Planta de situação

Libera o botão de submissão após validação para concluir o protocolo do projeto.

### Confirmação (Critérios de Aceite - BDD)

#### Cenário 1 (Positivo): Submissão Concluída com Checklist Completo
- **Dado** que o memorial foi gerado e todos os itens do checklist (incluindo ART, diagrama unifilar e planta) estão checados/anexados
- **Quando** o projetista clica em "Enviar para análise"
- **Então** o projeto é submetido à fila da concessionária
- **E** o status do projeto muda para "Em análise" na tela inicial.

#### Cenário 2 (Negativo): Envio Impedido por Pendência em Documento Técnico Obrigatório
- **Dado** que o projetista está na etapa "Memorial e envio" e o "Diagrama unifilar (PDF)" ainda não foi anexado
- **Quando** visualiza a lista de checagem antes do envio
- **Então** o item exibe o ícone de alerta com o botão "anexar"
- **E** o botão "Enviar para análise" permanece desabilitado.

### Checklist de Implementação
- [ ] Gerar pré-visualização do memorial descritivo em PDF padronizado
- [ ] Bloquear envio do projeto até que todos os documentos obrigatórios estejam anexados

---

## US06: Fila de Análise Técnica Priorizada

`US06` `Prioridade: Alta` `Sprint 3`

### Descrição
Painel de triagem técnica com métricas de produtividade, ordenação por SLA e sinalização dos alertas levantados pelo motor de pré-validação.

### User Story
> **Como** analista da Neoenergia,  
> **Quero** visualizar a fila de projetos ordenada por prazo de vencimento e pré-validada pelo sistema,  
> **Para que** eu possa priorizar os atendimentos críticos e focar a análise no julgamento técnico humano.

### Conversação (Regras de Negócio e Interface)
A tela exibe indicadores consolidados no topo:
- Total de projetos na fila
- Vencendo o prazo
- Analisados no dia
- Taxa de reprovação no mês

A tabela traz a listagem ordenada pela urgência de prazo de atendimento (ex.: vence hoje, atrasado, dias restantes) e expõe badges com a quantidade de alertas normativos identificados previamente pelo sistema.

A fila do analista mostra só os projetos que o gestor atribuiu a ele, e os indicadores contam só esses projetos. O gestor vê a fila inteira ([US23](#us23-distribuição-da-fila-de-análise)).

### Confirmação (Critérios de Aceite - BDD)

#### Cenário 1 (Positivo): Filtrar Projetos Prioritários com Prazo Crítico
- **Dado** que o analista está autenticado na "Fila de análise"
- **Quando** clica no filtro "Vencendo prazo"
- **Então** a listagem exibe apenas projetos com status de SLA urgente ("vence hoje" ou "atrasado")
- **E** exibe a indicação de alertas automáticos levantados pelo sistema.

#### Cenário 2 (Positivo/Acesso): Iniciar Análise de Projeto da Fila
- **Dado** que o analista seleciona o projeto com protocolo "2026-0481"
- **Quando** clica no botão "Analisar"
- **Então** é redirecionado para o ambiente de conferência e apontamentos do projeto ([US07](#us07-auditoria-de-memória-e-registro-pontual-de-apontamentos)).

### Checklist de Implementação
- [ ] Ordenar fila de análise por urgência de prazo de atendimento
- [ ] Exibir badges com a quantidade de alertas levantados pela pré-validação do sistema

---

## US07: Auditoria de Memória e Registro Pontual de Apontamentos

`US07` `Prioridade: Alta` `Sprint 4`

### Descrição
Ambiente de auditoria normativa da memória de cálculo com ferramenta de apontamentos granulares vinculados diretamente às etapas do projeto.

### User Story
> **Como** analista da Neoenergia,  
> **Quero** conferir a memória de cálculo pré-validada e registrar apontamentos vinculados diretamente à etapa do erro,  
> **Para que** o projetista corrija apenas o item divergente sem necessitar de retrabalho total.

### Conversação (Regras de Negócio e Interface)
O analista visualiza os dados submetidos e, na Visão Geral, as conferências do envio: checklist, pendências das unidades e alertas da verificação automática. Em Unidades, no lugar do painel de validações do projetista, uma linha resume as pendências que o projeto enviado ainda tem.  
É possível:
- Aprovar diretamente o projeto
- Abrir apontamentos categorizados como **"Bloqueante"** ou **"Ajuste"**, vinculados obrigatoriamente a uma etapa (ex.: Cargas especiais, Documentos).

Na reprovação, o sistema notifica o projetista dentro do próprio sistema ([US14](#us14-notificações-no-sistema)) e o direciona para a etapa apontada no seu painel.

**Regras do apontamento:**
- O projeto é atribuído ao analista pelo gestor ([US23](#us23-distribuição-da-fila-de-análise)). "Analisar" aparece só para o analista responsável. Outro analista não acessa o projeto; o gestor o vê em consulta, com "Em análise por" e o nome do responsável.
- O apontamento nasce de um atalho ou do formulário da coluna. Os atalhos preenchem o formulário: "Virar Apontamento", num alerta da verificação automática, traz a etapa e o item da norma; o grupo aberto em Unidades traz o grupo; "Apontar Documento", em Documentos, traz o tipo do documento. O formulário fica recolhido atrás de "Novo Apontamento", começa na seção aberta, e trocar a seção limpa o grupo, a parcela ou o documento escolhido.
- Cada apontamento registra a gravidade (**Bloqueante** ou **Ajuste**), a etapa (Dados da edificação, Unidades consumidoras com o grupo, Cálculo com a parcela, ou Documentos com o tipo), a descrição, o item da norma quando houver, o autor e a data.
- Até a decisão, os apontamentos ficam em rascunho e podem ser editados ou excluídos pelo analista.
- "Aprovar Projeto" só é liberado sem apontamento bloqueante aberto. "Reprovar com Apontamentos" exige ao menos um apontamento. As duas decisões pedem confirmação e registram o parecer.
- Ajuste não impede o andamento: o projeto pode ser aprovado com ajustes pendentes, que viram ressalvas no parecer, na Visão Geral e no memorial. O projetista não responde ressalva (validação com a cliente em 29/10).
- Os anexos do projeto abrem em um visualizador de PDF na aba "Documentos".
- Na reanálise, os apontamentos da versão anterior aparecem com a resposta do projetista. O analista aceita a correção, que fecha o apontamento, ou o reabre.
- Enquanto houver resposta do projetista a avaliar, nenhuma decisão é liberada: o analista aceita ou reabre cada apontamento respondido antes de aprovar ou reprovar.

### Confirmação (Critérios de Aceite - BDD)

#### Cenário 1 (Positivo): Aprovação de Projeto Regular
- **Dado** que o analista conferiu a memória de cálculo e os documentos anexos sem inconsistências
- **Quando** clica no botão "Aprovar projeto" e confirma a decisão
- **Então** o status do projeto é alterado para "Aprovado"
- **E** o histórico da auditoria é registrado com sucesso.

#### Cenário 2 (Negativo/Fluxo de Reprovação): Reprovação com Apontamento Específico Vinculado
- **Dado** que o analista identificou a ausência de comprovação do sistema de gerenciamento de recarga veicular
- **Quando** cadastra o apontamento bloqueante vinculado à "Etapa 3: cargas especiais" e clica em "Reprovar com apontamentos"
- **Então** o projeto tem o status alterado para "Reprovado" com o número de pendências registrado
- **E** o projetista recebe o apontamento direcionado exclusivamente para a etapa vinculada no seu painel.

#### Cenário 3 (Negativo): Aprovação Bloqueada por Apontamento Bloqueante Aberto
- **Dado** que o analista registrou um apontamento bloqueante no projeto
- **Quando** visualiza as ações do rodapé
- **Então** só o botão "Reprovar com Apontamentos" fica disponível
- **E** o rodapé indica que o apontamento bloqueante precisa ser resolvido ou excluído para aprovar.

#### Cenário 4 (Positivo): Aprovação com Ressalvas
- **Dado** que o analista registrou apenas apontamentos de ajuste no projeto
- **Quando** clica em "Aprovar Projeto", confere as ressalvas listadas na confirmação e confirma a decisão
- **Então** o projeto passa a "Aprovado" com os ajustes registrados como ressalvas
- **E** as ressalvas aparecem no parecer, na Visão Geral e no memorial da aprovação, sem resposta do projetista.

#### Cenário 5 (Positivo): Reanálise de Apontamento Corrigido
- **Dado** que o projeto voltou à fila como "Reanálise" com a resposta do projetista a um apontamento
- **Quando** o analista confere a correção e clica em "Aceitar Correção"
- **Então** o apontamento passa a "Resolvido"
- **E** deixa de contar como pendência para a aprovação.

### Checklist de Implementação
- [ ] Atribuir o projeto ao analista que inicia a análise
- [ ] Registrar apontamentos categorizados e vinculados à etapa exata da divergência
- [ ] Concluir decisão de aprovação ou reprovação pontual atualizando o status do projeto
- [ ] Abrir os anexos do projeto em um visualizador de PDF
- [ ] Aceitar ou reabrir os apontamentos respondidos na reanálise

---

## US08: Linha do Tempo e Histórico do Protocolo

`US08` `Prioridade: Média` `Sprint 6`

### Descrição
Painel de rastreabilidade temporal e métricas de retrabalho com histórico cronológico de versões e movimentações do protocolo.

### User Story
> **Como** analista da Neoenergia,  
> **Quero** consultar a linha do tempo e os indicadores de retrabalho do protocolo,  
> **Para que** eu possa acompanhar o histórico de versões e pendências antes de emitir a decisão final.

### Conversação (Regras de Negócio e Interface)
A tela exibe a linha do tempo dos eventos cronológicos (versões, triagens automáticas, reprovações e reenvios) com opção de alternar a ordenação.  
Na lateral, apresenta o card de ciclo de aprovação em dias e a tabela de métricas de retrabalho:
- Versões submetidas
- Ciclos de análise
- Apontamentos resolvidos
- Apontamentos em aberto
- Etapas do cálculo refeitas

Preserva as ações de aprovação e reprovação no rodapé.

### Confirmação (Critérios de Aceite - BDD)

#### Cenário 1 (Positivo): Visualizar Linha do Tempo e Indicadores de Retrabalho
- **Dado** que o analista está na tela de análise do projeto
- **Quando** seleciona a aba "Histórico"
- **Então** o sistema exibe os eventos cronológicos de tramitação do protocolo
- **E** apresenta o painel com o ciclo em dias e as métricas de retrabalho consolidadas.

#### Cenário 2 (Positivo/Navegação): Inverter a Ordenação dos Marcos Temporais
- **Dado** que o analista está visualizando a linha do tempo do protocolo
- **Quando** clica no botão de ordenação "Mais recente primeiro"
- **Então** a listagem inverte a ordem de exibição, listando os registros mais antigos no topo.

### Checklist de Implementação
- [ ] Exibir a linha do tempo cronológica com eventos, responsáveis e detalhamento dos marcos
- [ ] Apresentar os indicadores de dias de ciclo de aprovação e contadores de retrabalho

---

## US09: Correção de Apontamentos e Reenvio com Versionamento

`US09` `Prioridade: Alta` `Sprint 5`

### Descrição
Interface de correção pontual das pendências apontadas pela concessionária com controle automático de versionamento e reenvio do projeto sem perda dos dados já validados.

### User Story
> **Como** projetista externo,  
> **Quero** acessar a lista de apontamentos da reprovação, corrigir apenas as etapas indicadas e reenviar uma nova versão do projeto,  
> **Para que** eu não precise refazer o processo do zero.

### Conversação (Regras de Negócio e Interface)
Ao clicar em "Corrigir" na tela inicial, o projetista abre o detalhe do projeto ([US12](#us12-detalhe-do-projeto-e-histórico-de-tratamento)). A coluna de apontamentos do detalhe mostra o parecer, o reenvio da nova versão (ex.: Versão 2) e os apontamentos classificados como:
- **Bloqueante**
- **Ajuste**

Conta com atalhos que abrem a etapa exata onde ocorreu a divergência. O projetista faz os ajustes, registra uma justificativa com as alterações feitas e o sistema incrementa a versão do projeto. O botão de reenvio fica desabilitado enquanto houver apontamento bloqueante pendente de resolução.

**Regras da correção:**
- O projeto reprovado volta a ser editável. A etapa apontada mostra um selo no grupo, na parcela ou no documento indicado.
- Para cada apontamento, o projetista marca "Corrigido" com uma resposta curta, ou "Contestar" com uma justificativa, quando discorda do apontamento.
- Ao salvar um grupo ou substituir um documento apontado, o sistema pergunta se o apontamento foi corrigido, com a resposta já preenchida.
- Um apontamento bloqueante conta como tratado quando foi corrigido ou contestado.
- O reenvio recalcula a demanda e devolve o projeto à fila marcado como "Reanálise".

### Confirmação (Critérios de Aceite - BDD)

#### Cenário 1 (Positivo): Reenvio Bem-Sucedido de Nova Versão Corrigida
- **Dado** que o projetista corrigiu todas as pendências bloqueantes e preencheu o resumo das alterações
- **Quando** clica no botão "Reenviar projeto"
- **Então** o sistema incrementa o contador de versão do projeto (ex.: Versão 2)
- **E** atualiza o status na tela inicial para "Em análise", encaminhando o projeto de volta para a fila da concessionária.

#### Cenário 2 (Negativo): Tentativa de Reenvio com Pendência Bloqueante Aberta
- **Dado** que o projetista está na tela de reenvio e possui ao menos um apontamento bloqueante não corrigido
- **Quando** visualiza as opções de submissão
- **Então** o botão "Reenviar projeto" permanece desabilitado
- **E** o sistema exibe alerta indicando a obrigatoriedade de sanar todos os pontos bloqueantes antes de reenviar.

#### Cenário 3 (Positivo/Alternativo): Contestação de Apontamento
- **Dado** que o projetista discorda de um apontamento bloqueante
- **Quando** clica em "Contestar" e registra a justificativa
- **Então** o apontamento passa a "Contestado" e deixa de bloquear o reenvio
- **E** a justificativa aparece para o analista na reanálise.

### Checklist de Implementação
- [ ] Listar todos os apontamentos da análise anterior com links para edição direta nas etapas vinculadas
- [ ] Responder cada apontamento como corrigido ou contestado
- [ ] Incrementar automaticamente o número da versão e bloquear o reenvio enquanto houver pendência bloqueante aberta

---

## US10: Cadastro e Perfil do Projetista

`US10` `Prioridade: Média` `Sprint 6`

### Descrição
Cadastro do projetista externo com os dados profissionais que identificam o responsável técnico no projeto, no carimbo e no memorial.

### User Story
> **Como** projetista externo,  
> **Quero** criar minha conta e manter meus dados profissionais no sistema,  
> **Para que** meus projetos saiam identificados com o responsável técnico sem que eu precise digitar os dados a cada envio.

### Conversação (Regras de Negócio e Interface)
A tela de login ganha o link "Criar Conta". O cadastro pede:
- Nome completo, e-mail e senha
- Número do CREA com a UF
- Empresa (opcional) e telefone

O e-mail é único no sistema e a senha segue a política mínima (8 caracteres, com letra e número). A conta criada recebe o papel de projetista; analistas são criados pelo administrador ([US11](#us11-gestão-de-usuários)).

A página "Meu Perfil", no menu do usuário, permite editar os dados e trocar a senha. O nome e o CREA passam a preencher o campo "Responsável técnico" do carimbo do projeto e a identificação do memorial em PDF.

### Confirmação (Critérios de Aceite - BDD)

#### Cenário 1 (Positivo): Cadastro Concluído e Responsável Técnico Preenchido
- **Dado** que o projetista está na tela "Criar Conta"
- **Quando** preenche nome, e-mail, senha e CREA válidos e clica em "Criar Conta"
- **Então** o sistema cria a conta com o papel de projetista e abre "Meus Projetos"
- **E** os projetos criados por ele exibem o nome e o CREA no campo "Responsável técnico".

#### Cenário 2 (Negativo): E-mail Já Cadastrado
- **Dado** que já existe uma conta com o e-mail informado
- **Quando** o projetista tenta concluir o cadastro
- **Então** o sistema não cria a conta
- **E** exibe a mensagem *"Já existe uma conta com este e-mail."* no campo de e-mail.

### Checklist de Implementação
- [x] Criar conta de projetista com dados profissionais e política de senha
- [x] Editar perfil e trocar senha
- [x] Exibir o responsável técnico no carimbo e no memorial

---

## US11: Gestão de Usuários

`US11` `Prioridade: Média` `Sprint 6`

### Descrição
Área administrativa para criar analistas, desativar contas e redefinir senhas, sem depender de inserção manual no banco.

### User Story
> **Como** administrador da Neoenergia,  
> **Quero** gerenciar os usuários do sistema e seus papéis,  
> **Para que** a equipe de análise tenha acesso controlado e contas indevidas possam ser bloqueadas.

### Conversação (Regras de Negócio e Interface)
A tela "Usuários", visível só para o administrador, lista nome, e-mail, papel, situação (Ativo ou Inativo) e último acesso, com busca e filtro por papel.

Ações disponíveis:
- **Novo Usuário:** cria um analista com senha temporária, exibida uma única vez na tela.
- **Desativar e Reativar:** a conta inativa não entra no sistema e a sessão aberta é encerrada no próximo acesso à API.
- **Redefinir Senha:** gera uma senha temporária. No próximo login, o usuário é obrigado a trocá-la.

O sistema não envia e-mail: a senha temporária é repassada pelo administrador. Um administrador não pode desativar a própria conta.

### Confirmação (Critérios de Aceite - BDD)

#### Cenário 1 (Positivo): Criação de Analista com Senha Temporária
- **Dado** que o administrador está na tela "Usuários"
- **Quando** cria um usuário com o papel "Analista"
- **Então** o sistema exibe a senha temporária uma única vez
- **E** no primeiro login o analista é levado à troca obrigatória de senha.

#### Cenário 2 (Negativo): Acesso de Conta Desativada
- **Dado** que o administrador desativou a conta de um projetista
- **Quando** esse projetista tenta entrar no sistema
- **Então** o login é recusado com a mensagem *"Conta desativada. Procure a Neoenergia."*
- **E** nenhuma rota da API responde com o token anterior.

### Checklist de Implementação
- [ ] Listar, criar, desativar e reativar usuários
- [ ] Redefinir senha com troca obrigatória no próximo login
- [ ] Bloquear o acesso de contas inativas

---

## US12: Detalhe do Projeto e Histórico de Tratamento

`US12` `Prioridade: Alta` `Sprint 6`

### Descrição
Página única do projeto, aberta a partir da listagem ou da fila de análise, com o resumo, o conteúdo e o histórico de tratamento. Cada parte do projeto é uma seção da mesma página: quem pode editar edita ali, os demais consultam.

### User Story
> **Como** projetista externo,  
> **Quero** abrir qualquer projeto da minha listagem e ver o resumo e o histórico de tratamento,  
> **Para que** eu entenda em que ponto o projeto está e o que aconteceu com ele sem alternar entre telas.

### Conversação (Regras de Negócio e Interface)
"Ver Projeto", "Continuar" e "Corrigir" em "Meus Projetos" e "Analisar" na fila abrem o projeto em `/projetos/$id`. Projetista, analista e admin veem a mesma página; só as ações mudam por perfil e situação:
- Cabeçalho: uma faixa de 2 a 5 células, que muda por papel e situação, e "Ver Detalhes" para o resto. Abaixo dela, a trilha com a seção aberta, o nome, a situação e o endereço
  - Rascunho e aguardando envio (2): protocolo, com a última movimentação, e normas aplicadas
  - Reprovado (3): protocolo, com a data da devolução e, para o projetista, a versão em correção; apontamentos em aberto; normas aplicadas
  - Em análise, projetista (4): protocolo, com a data do envio; prazo de retorno; normas aplicadas; analista
  - Em análise, analista (4 ou 5): protocolo, com a data do recebimento; prazo de retorno; normas aplicadas; apontamentos; e o analista responsável para quem não é ele, como o gestor
  - Aprovado e vencido (4): protocolo, com a data da aprovação; validade; normas aplicadas; demanda aprovada
  - Para quem analisa, a faixa termina com os apontamentos da análise, bloqueantes e pendentes, em qualquer situação: reprovado com 4 células, aprovado com 5
  - "Ver Detalhes": responsável técnico, unidades, demanda, data de envio ou recebimento, dias corridos e suspensos, prazo suspenso do reprovado, analista, última movimentação e a data em que as revisões foram fixadas, sem repetir o que a faixa já mostra
  - Ações ao lado do nome, como links de texto: "Enviar para Análise" (dono, rascunho, habilitado com a checagem completa), "Reenviar Projeto" (dono, reprovado), "Excluir Projeto" no rascunho ([US20](#us20-exclusão-de-projeto-em-rascunho)) e "Atribuir Analista" ou "Trocar Analista" para o gestor em projeto em análise
- Seções: Visão Geral, Dados da Edificação (`/dados`), Unidades Consumidoras (`/unidades`), Cálculo de Demanda (`/calculo`), Memorial (`/memorial`), Documentos (`/documentos`) e Histórico (`/historico`). Cada seção indica se está concluída, desatualizada ou com apontamentos; num projeto enviado, todas aparecem concluídas
- Visão Geral: parecer, um cartão por seção com o que ela tem e o que falta, apontamentos para responder e reenvio quando reprovado ([US09](#us09-correção-de-apontamentos-e-reenvio-com-versionamento)), próximos passos quando em análise
- Seções editáveis em rascunho ou reprovado, pelo dono ou pelo admin no projeto dele; nos demais casos, só leitura. O admin que consulta o projeto de outro não vê os rodapés de etapa nem o recálculo
- O cálculo roda só quando o projetista pede ("Calcular Demanda" ou "Recalcular"). Se os dados mudarem depois do último cálculo, a seção avisa que ele está desatualizado
- Apontamentos de uma seção aparecem no topo dela e são respondidos ali (Corrigido ou Contestar). Um apontamento reaberto pelo analista aparece como "Reaberto", com a resposta anterior
- Analista: a mesma página, com a coluna de apontamentos ao lado das seções e a decisão no rodapé. No Histórico, a coluna desce para baixo da linha do tempo. `/fila-de-analise/$id` redireciona para `/projetos/$id`
  - As etapas diferem das do projetista: Visão Geral traz as conferências do envio; Dados mostra os valores como texto, sem formulário; Unidades abre nos grupos, sem o painel de validações, com uma linha das pendências que o projeto enviado ainda tem; Cálculo começa pela verificação automática, seguida da decomposição, do dimensionamento e da composição das cargas; Memorial sai sem a checagem antes do envio; Documentos lista os anexos acima do visualizador. Os rodapés de etapa, o aviso de recálculo e os apontamentos no topo das seções são do projetista e não aparecem, nem para o gestor em consulta
  - Coluna: a lista vem primeiro, com "Nesta Seção" e "Outras Seções", esta recolhida. O formulário fica recolhido atrás de "Novo Apontamento", no fim da lista, e começa na seção aberta, mostrada num chip "Vinculado a" com "Alterar" e o botão de remover o vínculo. "Virar Apontamento", o grupo aberto em Unidades e "Apontar Documento" preenchem o novo apontamento
  - Ações na linha: "Editar" e "Excluir" no rascunho; "Aceitar" ou "Aceitar Correção" e "Reabrir" no que o projetista respondeu. Depois de cada ação, o foco fica na linha, ou passa ao próximo item quando ela some, e a coluna anuncia o resultado
  - Na Visão Geral, a triagem automática é o campo de conclusão, no topo da coluna

Enquanto o projeto está em análise, a faixa do cabeçalho mostra a data do envio e, abaixo dela, um aviso diz que os dados ficam bloqueados até o parecer.

### Confirmação (Critérios de Aceite - BDD)

#### Cenário 1 (Positivo): Consulta do Histórico de um Projeto Reprovado
- **Dado** que o projetista está em "Meus Projetos"
- **Quando** clica na linha do projeto "Condomínio Vila Nova", reprovado com 3 apontamentos
- **Então** a página do projeto exibe o cabeçalho com a situação "Reprovado" e a versão 1
- **E** a Visão Geral mostra o parecer, os 3 apontamentos e o reenvio.

#### Cenário 2 (Negativo): Tentativa de Edição de Projeto Enviado
- **Dado** que o projeto está "Em análise"
- **Quando** o projetista abre a seção "Unidades Consumidoras"
- **Então** os grupos aparecem só para leitura, sem "Adicionar Grupo" nem edição
- **E** o topo indica a data do envio.

### Checklist de Implementação
- [ ] Abrir o projeto em `/projetos/$id` a partir da listagem e da fila, com o cabeçalho e as seções
- [ ] Exibir as ações conforme o perfil e a situação do projeto
- [ ] Seções editáveis só para quem pode editar; só leitura para os demais
- [ ] Coluna de apontamentos e decisão do analista na mesma página

---

## US13: Versão Congelada do Envio

`US13` `Prioridade: Média` `Sprint 8`

### Descrição
Registro imutável de cada envio, com o memorial, o cálculo e os documentos da versão, como evidência da análise.

### User Story
> **Como** analista da Neoenergia,  
> **Quero** que cada envio fique registrado exatamente como foi submetido,  
> **Para que** a minha análise e o parecer se refiram a uma versão que não muda depois.

### Conversação (Regras de Negócio e Interface)
No envio e em cada reenvio, o sistema grava a versão do projeto com:
- Número da versão, data e autor do envio
- O memorial em PDF gerado naquele momento, com o protocolo, a versão e a data impressos no rodapé
- O cálculo usado e os documentos anexados
- O resumo das alterações informado no reenvio ([US09](#us09-correção-de-apontamentos-e-reenvio-com-versionamento))

O memorial oficial é o do envio: o download de um projeto enviado devolve sempre o PDF gravado na versão. Enquanto o projeto está em rascunho ou em correção, o memorial sai marcado como "Prévia".

O memorial da versão não é regerado: alterações feitas depois da reprovação entram apenas na versão seguinte. A lista de versões e o comparativo entre duas versões saíram da aba "Histórico" ([US08](#us08-linha-do-tempo-e-histórico-do-protocolo)) em 20/11. As versões continuam gravadas, e cada memorial segue verificável pelo código.

**Autenticidade do memorial e da planilha:**
- O PDF leva nos metadados o título, o projetista, o protocolo, a versão e as normas aplicadas.
- No envio, o sistema imprime no rodapé um código de verificação e um QR code com o link da verificação, assina o PDF com o certificado do AMPERE (PAdES) e grava o SHA-256 do arquivo assinado. A aprovação com ressalvas emite um segundo memorial, assinado da mesma forma.
- A planilha de cálculo em XLSX leva a aba "Autenticidade", com protocolo, versão, data, autor, código e link. Cada download gera uma cópia com código próprio e grava o SHA-256 dela. A planilha não tem assinatura criptográfica.
- A página interna "Verificar Autenticidade", restrita a analistas e administradores, recebe o código ou o arquivo (PDF ou XLSX) e informa se ele corresponde a um documento registrado, com o tipo, o protocolo, a versão e as datas. No PDF, a assinatura também precisa estar íntegra e ser de um certificado confiável. Qualquer alteração no arquivo muda o hash, e a verificação falha. O projetista que abre o QR code volta ao painel com o aviso de que a verificação é feita pela Neoenergia.

### Confirmação (Critérios de Aceite - BDD)

#### Cenário 1 (Positivo): Memorial da Versão Preservado Após Correção
- **Dado** que o projeto foi reprovado na versão 1 e o projetista alterou um grupo de UCs
- **Quando** o analista baixa o memorial da versão 1 na aba "Histórico"
- **Então** o PDF mostra os grupos e a demanda exatamente como foram enviados
- **E** o rodapé identifica o protocolo, a versão 1 e a data do envio.

#### Cenário 2 (Negativo): Memorial Alterado Fora do Sistema
- **Dado** que o memorial da versão 1 foi editado depois do download
- **Quando** o arquivo é enviado em "Verificar Autenticidade"
- **Então** o sistema informa que o documento não corresponde a nenhuma versão registrada
- **E** o código impresso no rodapé continua levando à versão original.

### Checklist de Implementação
- [ ] Gravar a versão com memorial, cálculo e documentos a cada envio
- [ ] Baixar o memorial de qualquer versão
- [ ] Gravar o hash e os metadados do memorial e imprimir o código de verificação
- [ ] Verificar a autenticidade do memorial pelo código ou pelo arquivo

---

## US14: Notificações no Sistema

`US14` `Prioridade: Média` `Sprint 8`

### Descrição
Central de notificações no sino do cabeçalho para os dois perfis, sem envio de e-mail.

### User Story
> **Como** usuário do sistema, projetista, analista ou gestor,  
> **Quero** ser avisado dentro do sistema quando um projeto meu muda de situação,  
> **Para que** eu aja no momento certo sem precisar conferir cada projeto.

### Conversação (Regras de Negócio e Interface)
O sino do cabeçalho exibe o número de notificações não lidas e abre o painel de notificações (protótipos "Painel · Notificações" de cada perfil).

Eventos notificados:
- **Projetista:** projeto aprovado, projeto reprovado com o número de apontamentos, apontamento reaberto na reanálise e aprovação perto de expirar ([US15](#us15-prazos-de-análise-e-validade-da-aprovação))
- **Analista:** projeto atribuído reenviado, prazo de análise vencendo em até 3 dias e prazo vencido
- **Gestor:** projeto enviado ou reenviado que ficou sem analista, "Projeto 2026-1002 aguardando analista", com link para a fila filtrada em "Não Atribuído" ([US23](#us23-distribuição-da-fila-de-análise)). Ao atribuir o projeto, o aviso fica lido para todos os gestores

Cada notificação mostra o protocolo, o texto, a data relativa e leva à tela do projeto, ou à fila no caso do gestor. Clicar marca como lida, e o painel tem "Marcar Todas como Lidas". O sistema não envia e-mail.

### Confirmação (Critérios de Aceite - BDD)

#### Cenário 1 (Positivo): Projetista Avisado da Reprovação
- **Dado** que o analista reprovou o projeto "2026-1004" com 3 apontamentos
- **Quando** o projetista entra no sistema
- **Então** o sino exibe 1 notificação não lida
- **E** a notificação "Projeto 2026-1004 reprovado com 3 apontamentos" abre os apontamentos do projeto.

#### Cenário 2 (Positivo): Leitura das Notificações
- **Dado** que o analista tem 4 notificações não lidas
- **Quando** clica em "Marcar Todas como Lidas"
- **Então** o contador do sino desaparece
- **E** as notificações continuam listadas no painel como lidas.

### Checklist de Implementação
- [ ] Gerar notificações nos eventos de cada perfil
- [ ] Exibir o contador de não lidas e o painel no sino do cabeçalho
- [ ] Marcar notificações como lidas

---

## US15: Prazos de Análise e Validade da Aprovação

`US15` `Prioridade: Média` `Sprint 9`

### Descrição
Controle do prazo de 30 dias da análise, suspenso enquanto o projeto aguarda o projetista, e da validade de 36 meses da aprovação.

### User Story
> **Como** analista da Neoenergia,  
> **Quero** que o prazo de análise e a validade da aprovação sigam as regras do processo,  
> **Para que** a fila mostre prazos reais e projetos aprovados há mais de 36 meses não sejam usados como válidos.

### Conversação (Regras de Negócio e Interface)
Regras do processo de submissão da Neoenergia PE:
- **Prazo de análise:** 30 dias a partir do envio, suspenso enquanto o projeto está reprovado aguardando correção. No reenvio, a contagem retoma com os dias que restavam.
- **Validade da aprovação:** 36 meses a partir da aprovação (DIS-NOR-053, item 6.27.6). Vencido o prazo, o projeto passa à situação "Expirado".

A fila ([US06](#us06-fila-de-análise-técnica-priorizada)) e o painel do projeto exibem os dias corridos, os dias suspensos e o prazo final. O projetista vê a data de validade do projeto aprovado e é avisado 30 dias antes do vencimento ([US14](#us14-notificações-no-sistema)).

### Confirmação (Critérios de Aceite - BDD)

#### Cenário 1 (Positivo): Prazo Suspenso Durante a Correção
- **Dado** que o projeto foi reprovado no 12º dia de análise
- **Quando** o projetista reenvia a versão corrigida 10 dias depois
- **Então** o projeto volta à fila com 18 dias restantes
- **E** o histórico registra 10 dias de prazo suspenso.

#### Cenário 2 (Negativo): Aprovação Expirada
- **Dado** que um projeto foi aprovado há mais de 36 meses
- **Quando** o projetista o visualiza em "Meus Projetos"
- **Então** a situação exibida é "Expirado"
- **E** o painel do projeto informa a data em que a validade terminou.

### Checklist de Implementação
- [ ] Suspender e retomar o prazo de análise na reprovação e no reenvio
- [ ] Expirar a aprovação após 36 meses
- [ ] Exibir prazo restante, dias suspensos e validade

---

## US16: Painel do Projetista

`US16` `Prioridade: Média` `Sprint 7`

### Descrição
Painel inicial do projetista com o que exige ação e os indicadores de qualidade dos seus envios.

### User Story
> **Como** projetista externo,  
> **Quero** ver em um painel o que exige minha ação e como meus projetos têm se saído na análise,  
> **Para que** eu priorize o trabalho e reduza as reprovações nos próximos envios.

### Conversação (Regras de Negócio e Interface)
O item "Painel" entra no menu do projetista e passa a ser a tela inicial após o login. O painel exibe:
- **Exige ação:** projetos reprovados, com o número de bloqueantes em aberto, e rascunhos sem movimentação há mais de 15 dias, cada um com o atalho para a etapa
- **Em análise:** projetos na fila com os dias restantes do prazo
- **Indicadores do período:** projetos enviados, taxa de aprovação na primeira análise, tempo médio até a aprovação e demanda total aprovada
- **Apontamentos mais recebidos:** ranking por etapa e item da norma, com a quantidade

O período é selecionável entre últimos 30 dias, últimos 90 dias e ano corrente.

### Confirmação (Critérios de Aceite - BDD)

#### Cenário 1 (Positivo): Projeto que Exige Ação
- **Dado** que o projetista tem um projeto reprovado com 2 apontamentos bloqueantes em aberto
- **Quando** abre o "Painel"
- **Então** o projeto aparece em "Exige ação" com o número de bloqueantes
- **E** o atalho "Ver Apontamentos" abre a correção do projeto.

#### Cenário 2 (Negativo): Projetista sem Projetos Enviados
- **Dado** que o projetista ainda não enviou nenhum projeto
- **Quando** abre o "Painel"
- **Então** os indicadores exibem a mensagem *"Os indicadores aparecem depois do primeiro envio."*
- **E** o painel oferece o atalho "Novo Projeto".

### Checklist de Implementação
- [ ] Listar os projetos que exigem ação e os que estão em análise
- [ ] Calcular os indicadores do período selecionado
- [ ] Exibir o ranking dos apontamentos mais recebidos

---

## US17: Painel do Analista

`US17` `Prioridade: Média` `Sprint 9`

### Descrição
Painel de indicadores da equipe de análise e histórico dos pareceres de cada analista.

### User Story
> **Como** analista da Neoenergia,  
> **Quero** acompanhar os indicadores da análise e os erros mais frequentes nos projetos recebidos,  
> **Para que** a equipe dimensione a demanda e oriente os projetistas sobre as falhas recorrentes.

### Conversação (Regras de Negócio e Interface)
O "Painel" do analista e "Projetos" substituem a Fila de Análise, os Indicadores e Meus Pareceres do protótipo H7 (20/11). "Projetos" lista os projetos atribuídos a ele, em análise e já decididos. O Painel segue o layout dos outros painéis: na faixa, em análise, vencendo o prazo, analisados hoje e reprovação no mês; no acompanhamento, os próximos do prazo e o total por situação; em "Exige Ação", os atrasados ou que vencem hoje, com "Analisar".

O seletor de período ("Últimos 30 dias", "Últimos 90 dias" e "Ano corrente") fica no topo do Painel do analista e do gestor e vale só para os indicadores: a faixa e o "Exige Ação" mostram sempre o dia de hoje. Depois do que já está no acompanhamento, entram os indicadores do período:
- Projetos recebidos, aprovados e reprovados no período
- Projetos recebidos e decididos por semana
- **Apontamentos mais frequentes** por etapa e item da norma
- Tempo médio de análise e de ciclo completo até a aprovação, com os prazos cumpridos e vencidos
- Taxa de reprovação por mês
- Alertas por categoria da edificação (residencial, não residencial e misto)
- Municípios com mais projetos
- Projetos com mais de uma reprovação

Os projetos em análise por analista ficam só na "Carga por Analista" do gestor. Se os indicadores não carregarem, só essa parte mostra o erro com "Tentar Novamente"; o restante do Painel continua.

Em "Projetos", os filtros "Aprovados" e "Reprovados" listam os projetos decididos pelo analista, com a decisão e a data, da decisão mais recente para a mais antiga, com os filtros da [US18](#us18-filtros-e-ordenação-das-listagens).

**Escopo por papel** (validação com a cliente em 20/11):
- Para o analista, os indicadores, o ranking de apontamentos e as listas contam só os projetos atribuídos a ele, como a fila ([US23](#us23-distribuição-da-fila-de-análise)). O gestor vê os números da equipe toda
- Os projetos listados pelo ranking abrem para o analista só se estiverem atribuídos a ele
- Os projetos decididos em "Projetos" são os que continuam atribuídos ao analista. O projeto reatribuído ou redistribuído depois da decisão sai da lista de quem o tinha

### Confirmação (Critérios de Aceite - BDD)

#### Cenário 1 (Positivo): Consulta dos Apontamentos Mais Frequentes
- **Dado** que o analista está no "Painel" com o período "Últimos 90 dias"
- **Quando** visualiza o ranking de apontamentos
- **Então** o sistema lista as etapas e os itens da norma ordenados pela quantidade de apontamentos
- **E** clicar em um item lista os projetos que receberam esse apontamento.

#### Cenário 2 (Positivo): Histórico de Pareceres
- **Dado** que o analista decidiu 12 projetos no mês
- **Quando** abre "Projetos" e filtra por "Reprovados"
- **Então** a lista exibe apenas os projetos que ele reprovou, com o número de apontamentos
- **E** cada linha abre a análise do projeto em modo de consulta.

### Checklist de Implementação
- [x] Calcular os indicadores da equipe no período selecionado
- [x] Exibir o ranking dos apontamentos mais frequentes
- [ ] Listar os projetos decididos pelo analista em "Projetos"

---

## US18: Filtros e Ordenação das Listagens

`US18` `Prioridade: Alta` `Sprint 5`

### Descrição
Filtros combináveis e ordenação por coluna em "Meus Projetos" e na "Fila de Análise", preservados na URL.

### User Story
> **Como** projetista ou analista,  
> **Quero** filtrar e ordenar as listagens pelos critérios que importam no meu trabalho,  
> **Para que** eu encontre rapidamente os projetos que preciso tratar.

### Conversação (Regras de Negócio e Interface)
**Meus Projetos** passa a ter, além da situação e da busca por nome ou protocolo:
- Ordenação por nome, demanda, data de criação e última atualização, crescente e decrescente, pelo cabeçalho da coluna
- Filtros por UF, município, período de criação e situação dos apontamentos em aberto (bloqueante, qualquer ou nenhum)

**Fila de Análise** passa a ter, além dos filtros "Vencendo prazo", "Acima de 50 kVA" e "Reanálise" e da ordenação por prazo:
- Ordenação por data de recebimento, demanda e número de alertas
- Filtros por analista responsável, UF e município

UF, município e apontamentos aceitam vários valores; as opções de município são todos os municípios atendidos, com busca. Os filtros se combinam, ficam na URL e aparecem como etiquetas removíveis acima da tabela, com o botão "Limpar Filtros". A ordenação padrão continua sendo a última atualização em "Meus Projetos" e o prazo na fila.

### Confirmação (Critérios de Aceite - BDD)

#### Cenário 1 (Positivo): Filtros Combinados com Ordenação
- **Dado** que o analista está na "Fila de Análise"
- **Quando** filtra o município "Recife", marca "Reanálise" e ordena por demanda decrescente
- **Então** a tabela exibe só as reanálises de Recife, da maior para a menor demanda
- **E** a URL guarda os filtros e a ordenação ao recarregar a página.

#### Cenário 2 (Negativo): Combinação sem Resultado
- **Dado** que o projetista filtrou um município sem projetos no período escolhido
- **Quando** a listagem é atualizada
- **Então** a tabela exibe *"Nenhum projeto encontrado para os critérios informados"*
- **E** oferece o botão "Limpar Filtros".

### Checklist de Implementação
- [ ] Ordenar "Meus Projetos" por coluna nos dois sentidos
- [ ] Filtrar "Meus Projetos" por UF, município, período e apontamentos em aberto
- [ ] Ordenar e filtrar a fila pelos critérios novos
- [ ] Exibir os filtros ativos como etiquetas removíveis

---

## US19: Exportação em Planilha

`US19` `Prioridade: Baixa` `Sprint 9`

### Descrição
Exportação do cálculo de demanda e das listagens em planilha, para uso fora do sistema. O sistema não importa planilhas.

### User Story
> **Como** projetista ou analista,  
> **Quero** exportar o cálculo e as listagens em planilha,  
> **Para que** eu possa arquivar, conferir ou reaproveitar os dados em outras ferramentas.

### Conversação (Regras de Negócio e Interface)
- **Cálculo de demanda:** o botão "Exportar Planilha", ao lado do download do memorial, gera um `.xlsx` com uma aba de identificação, uma de grupos de UCs e uma com cada etapa do cálculo, a fórmula, os detalhes, o item da norma e o valor. As abas de resultado, verificações e tabelas aplicadas repetem o restante da tela de cálculo.
- **Listagens:** "Meus Projetos" e a "Fila de Análise" exportam em `.csv` as linhas que estão filtradas na tela, com as colunas e as situações em português.

Números saem no formato brasileiro, com vírgula decimal, datas no horário de Recife, e o nome do arquivo leva o protocolo ou a data da exportação.

### Confirmação (Critérios de Aceite - BDD)

#### Cenário 1 (Positivo): Exportação do Cálculo
- **Dado** que o projeto tem um cálculo de demanda realizado
- **Quando** o projetista clica em "Exportar Planilha"
- **Então** o sistema baixa o arquivo `2026-1008-calculo.xlsx`
- **E** a planilha traz as mesmas etapas e valores da tela de cálculo.

#### Cenário 2 (Negativo): Exportação sem Cálculo
- **Dado** que o projeto ainda não tem cálculo
- **Quando** o projetista visualiza a etapa de memorial
- **Então** o botão "Exportar Planilha" fica desabilitado
- **E** a dica informa que é preciso calcular a demanda antes.

#### Cenário 3 (Negativo): Exportação com Cálculo Desatualizado
- **Dado** que os dados do projeto mudaram depois do último cálculo
- **Quando** o projetista tenta exportar a planilha
- **Então** o sistema recusa a exportação, como faz com o memorial
- **E** informa que é preciso recalcular a demanda.

### Checklist de Implementação
- [ ] Exportar o cálculo de demanda em `.xlsx`
- [ ] Exportar as listagens filtradas em `.csv`

---

## US20: Exclusão de Projeto em Rascunho

`US20` `Prioridade: Média` `Sprint 4`

### Descrição
Exclusão de projetos ainda não enviados, com confirmação, a partir da listagem e do painel do projeto.

### User Story
> **Como** projetista externo,  
> **Quero** excluir projetos em rascunho que não vou mais enviar,  
> **Para que** minha listagem mostre apenas o que está em andamento.

### Conversação (Regras de Negócio e Interface)
A ação "Excluir Projeto" aparece no menu de ações da linha e no painel do projeto ([US12](#us12-detalhe-do-projeto-e-histórico-de-tratamento)), apenas para projetos em rascunho. A confirmação exibe o nome e o protocolo do projeto e avisa que grupos, cálculos e documentos serão removidos.

Projetos enviados, reprovados ou aprovados não podem ser excluídos: o protocolo faz parte do histórico da concessionária. A exclusão de um grupo de UCs passa a pedir a mesma confirmação.

### Confirmação (Critérios de Aceite - BDD)

#### Cenário 1 (Positivo): Exclusão Confirmada
- **Dado** que o projetista tem o rascunho "Residencial Monte Verde"
- **Quando** clica em "Excluir Projeto" e confirma no diálogo
- **Então** o projeto deixa de aparecer em "Meus Projetos"
- **E** o contador de "Rascunho" diminui em 1.

#### Cenário 2 (Negativo): Projeto Enviado não Pode ser Excluído
- **Dado** que o projeto está "Em análise"
- **Quando** o projetista abre o menu de ações da linha
- **Então** a opção "Excluir Projeto" não é exibida
- **E** a API recusa a exclusão com a mensagem *"Só é possível excluir um projeto em rascunho."*

### Checklist de Implementação
- [ ] Excluir rascunho com confirmação na listagem e no painel do projeto
- [ ] Pedir confirmação na exclusão de grupo de UCs

---

## US23: Distribuição da Fila de Análise

`US23` `Prioridade: Média` `Sprint 8`

### Descrição
Distribuição dos projetos enviados entre os analistas pelo gestor, projeto a projeto.

### User Story
> **Como** gestor da Neoenergia (`admin`),  
> **Quero** atribuir cada projeto a um analista,  
> **Para que** a carga da análise fique equilibrada.

### Conversação (Regras de Negócio e Interface)
O gestor escolhe o analista no cabeçalho do projeto em análise, em "Atribuir Analista" ou "Trocar Analista". A seleção em lote na fila saiu em 20/11. O gestor acha os projetos sem analista em "Projetos", com a situação "Em análise" e o analista "Sem analista". Na reatribuição, os apontamentos em rascunho passam para o novo analista; os publicados ficam com o autor original.

Quando o gestor cria o projeto em nome de um projetista, pode escolher o analista no campo opcional "Analista". O analista recebe o projeto no envio e não vê o rascunho antes disso. Sem essa escolha, o projeto fica "Não Atribuído" no envio até o gestor atribuir. Na reanálise, o projeto volta para o analista que reprovou, se ele ainda puder analisar; senão, fica "Não Atribuído". Quando o projeto fica "Não Atribuído", os gestores ativos recebem uma notificação ([US14](#us14-notificações-no-sistema)).

A regra por município (cada município com um analista fixo) saiu em 20/11: foi proposta do time, não pedido da cliente, e o gestor é quem distribui.

**Atribuição só pelo gestor** (validação com a cliente em 29/10):
- "Projetos" mostra ao gestor a coluna "Analista", com "Sem analista" no projeto em análise que ninguém tem
- O analista não assume projeto sozinho: "Analisar" aparece só para o responsável ([US07](#us07-auditoria-de-memória-e-registro-pontual-de-apontamentos))
- O papel `admin` aparece como "Gestor" na interface
- O filtro "Analista" de "Projetos" também lista, como "(Inativo)", o analista desativado que ainda tem projetos em análise, para o gestor reatribuí-los. Ele não aparece em "Atribuir Analista"

**Analista vê só os projetos atribuídos** (validação com a cliente em 20/11):
- A fila, a exportação e o projeto ficam restritos aos projetos atribuídos ao analista, incluindo os que ele já decidiu
- A fila é só do analista; o gestor acompanha os projetos em "Projetos" e a fila no Painel
- Projeto sem analista ou de outro analista não abre para o analista; o reatribuído sai do alcance de quem o tinha
- Ao abrir um projeto fora do seu alcance, o analista vê "Projeto não encontrado" e volta para a fila
- As notificações do analista sobre o projeto que ele perdeu passam a levar à fila, na reatribuição pelo gestor e na redistribuição do reenvio

### Confirmação (Critérios de Aceite - BDD)

#### Cenário 1 (Positivo): Atribuição pelo Gestor
- **Dado** que o projetista enviou um projeto
- **Quando** o gestor o atribui à analista Ana no cabeçalho do projeto
- **Então** o projeto passa a "Em análise por" Ana
- **E** o histórico do protocolo registra a atribuição pelo gestor.

#### Cenário 2 (Negativo): Reatribuição para Analista Inativo
- **Dado** que o gestor abriu "Trocar Analista" num projeto em análise
- **Quando** tenta atribuí-lo a um analista desativado
- **Então** o sistema recusa com a mensagem *"Analista inativo."*
- **E** o projeto mantém o analista anterior.

### Checklist de Implementação
- [ ] Atribuir e reatribuir analista em lote na fila
- [ ] Deixar o projeto "Não Atribuído" no envio e devolver a reanálise a quem reprovou
- [ ] Notificar os gestores quando o projeto fica "Não Atribuído"

---

## US24: Painel do Administrador

`US24` `Prioridade: Média` `Sprint 9`

### Descrição
Painel inicial do administrador com o estado dos usuários, da fila e os indicadores da análise. É a entrada do suporte: acesso perdido, senha e conta desativada.

### User Story
> **Como** administrador da Neoenergia,  
> **Quero** um painel com o estado dos usuários, dos projetos e da fila,  
> **Para que** eu resolva problemas de acesso e acompanhe a operação sem depender das listagens principais.

### Conversação (Regras de Negócio e Interface)
O item "Painel" entra no menu do administrador e passa a ser a tela inicial após o login. Desde 21/11, os painéis dos três papéis têm o mesmo layout: a faixa verde com quatro números, uma coluna de acompanhamento e a coluna "Exige Ação". A listagem dos projetos fica em "Projetos". No painel do gestor:
- **Faixa:** projetos em análise, sem analista, com prazo até 3 dias e atrasados
- **Acompanhamento:** carga por analista ([US23](#us23-distribuição-da-fila-de-análise)) e os usuários ativos por papel e inativos, cada número abrindo a tela "Usuários" ([US11](#us11-gestão-de-usuários)) com o filtro aplicado. Abaixo, os indicadores da equipe no período escolhido no topo do Painel, os mesmos do analista ([US17](#us17-painel-do-analista))
- **Exige Ação:** projetos sem analista, análises atrasadas, trocas de senha pendentes e contas sem acesso há mais de 30 dias, cada item com o atalho para a lista filtrada; o que está zerado não aparece

### Confirmação (Critérios de Aceite - BDD)

#### Cenário 1 (Positivo): Usuário com Troca de Senha Pendente
- **Dado** que o administrador está no "Painel"
- **Quando** clica em "Troca de senha pendente"
- **Então** a tela "Usuários" lista só os usuários que ainda não trocaram a senha temporária
- **E** cada linha oferece "Redefinir Senha".

#### Cenário 2 (Negativo): Acesso de Outro Papel
- **Dado** que um projetista está autenticado
- **Quando** abre o endereço do painel do administrador
- **Então** o sistema leva à tela inicial do projetista
- **E** a API responde 403 aos indicadores do administrador.

### Checklist de Implementação
- [ ] Calcular os contadores de usuários, projetos e fila
- [ ] Abrir a tela "Usuários" com o filtro de cada contador
- [ ] Mostrar os indicadores da análise da equipe
