# Back-end

> API e motor de cálculo de demanda elétrica em Java com Spring Boot.

**Stack:** Java 21, Spring Boot 4.1, Spring Data JPA, PostgreSQL 16, Maven, springdoc, Spotless

---

## Propósito

- Expor endpoints HTTP que recebem os parâmetros de projetos elétricos e retornam o cálculo de demanda
- Encapsular as regras normativas da Neoenergia Pernambuco em classes de domínio
- Garantir rastreabilidade: cada resultado indica quais regras foram aplicadas

---

## Requisitos Técnicos (Disciplina POO)

- Mínimo de **3 classes de domínio** (entidades persistidas no banco)
- Todas as histórias leem e/ou escrevem no banco de dados
- Princípios OOP aplicados: encapsulamento, herança, polimorfismo
- Geração automática de boilerplate (ex.: Lombok) **não é permitida**

---

## Como Executar

Requisitos: **JDK 21** e **Docker**.

Tudo em container:

```bash
cp .env.example .env
docker compose up
```

Apenas o banco em container, com a aplicação pela IDE ou pelo wrapper:

```bash
cp .env.example .env
docker compose up -d db
./mvnw spring-boot:run
```

API em `http://localhost:8080/api`, documentação em `http://localhost:8080/api/docs`.

### Exportações

- `GET /api/projects/{id}/calculation.xlsx` baixa o último cálculo gravado, com as abas
  Identificação, Grupos, Etapas, Resultado, Verificações, Tabelas Aplicadas e Autenticidade. Projeto
  sem cálculo responde 404; dados alterados depois do cálculo respondem 409, como no memorial. Cada
  download é registrado com código próprio, que analistas e administradores conferem em
  `/verificar-autenticidade`.
- `GET /api/projects/export.csv` exporta todos os projetos visíveis ao usuário.
- `GET /api/review-queue/export.csv` exporta os projetos da fila visíveis ao usuário (apenas
  `reviewer` e `admin`).

As exportações CSV aceitam os mesmos filtros e parâmetros `sort`/`direction` das respectivas
listagens, sem paginação. Os arquivos usam ponto e vírgula, codificação UTF-8 com BOM, cabeçalhos
e situações em português, números em pt-BR e datas no horário de Recife.

---

## Comandos

| Comando | O que faz |
| :--- | :--- |
| `docker compose up` | banco e API em container |
| `docker compose up -d db` | apenas o banco |
| `./mvnw spring-boot:run` | roda a aplicação localmente |
| `./mvnw spotless:apply` | formata o código; obrigatório antes do PR |
| `./mvnw clean verify` | compila, checa a formatação e roda os testes; exige o PostgreSQL no ar com o banco `ampere_test` |
| `docker compose down -v` | derruba tudo e **apaga o volume do banco** |

---

## Autenticação

`/api/projects` exige token. A cada inicialização fora dos profiles `prod` e `test`, ou com o profile `demo`, o `DataSeeder` cria os usuários de desenvolvimento que ainda não existem (a checagem é por e-mail). Todos têm a senha `senha@123`:

| E-mail | Papel | Observação |
| :--- | :--- | :--- |
| `user@ampere.com` | `user` | CREA 123456/PE |
| `projetista@ampere.com` | `user` | Carla Projetista, CREA 654321/PE |
| `joao@ampere.com` | `user` | João Batista, CREA 223344/PB, projetos em Pedras de Fogo |
| `novo@ampere.com` | `user` | Diego Novato, senha temporária: troca no primeiro login |
| `inativo@ampere.com` | `user` | Conta desativada |
| `admin@ampere.com` | `admin` | |
| `conferente@ampere.com` | `admin` | Publica as tabelas que o admin cadastra |
| `revisor@ampere.com` | `reviewer` | |
| `analista@ampere.com` | `reviewer` | Ana Analista |

O `DemoScenarioSeeder` cria, por protocolo, os projetos de cada caso do sistema: rascunhos, análise, reprovações, aprovações e revisões de tabela normativa. Cada cenário só entra se o protocolo estiver livre, com datas coerentes e prazos relativos ao momento do seed. Projeto do seed criado antes do histórico do protocolo ganha os eventos da própria história na próxima subida, sem reset. `ampere.seed.reset-scenarios=true` (ou `SEED_RESET_SCENARIOS=true`) apaga e recria só os projetos do seed, com datas novas. Os cenários estão em [`docs/produto/dados-de-demonstracao.md`](../../docs/produto/dados-de-demonstracao.md). Em produção, `SPRING_PROFILES_ACTIVE=prod,demo` liga os dois seeds e mantém o `JWT_SECRET` obrigatório; nesse caso o seed nunca altera um projeto que não criou.

O conferente existe para a dupla leitura das tabelas normativas: quem cadastra uma tabela não a publica. O revisor é o analista; num banco antigo, em que ele era `admin`, o `DataSeeder` o passa para `reviewer`.

```bash
curl -s -X POST http://localhost:8080/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"user@ampere.com","password":"senha@123"}'
```

A gestão de usuários (`/api/users/**`, exceto `/api/users/me`), a atribuição em lote (`/api/review-queue/assignment`), a lista de analistas da atribuição (`/api/review-queue/reviewers`) e o painel do administrador (`/api/dashboard/admin`) exigem o papel `admin`; as tabelas normativas (`/api/normative-tables/**`) e o resto da fila (`/api/review-queue/**`) aceitam `reviewer` e `admin`. Nas tabelas, quem cadastra uma revisão não a publica, e só quem cadastrou altera o rascunho; excluí-lo é de quem cadastrou ou do `admin`. Os caminhos nomeiam o recurso, nunca o papel: a restrição fica no `SecurityConfig`.

### Cadastro e Perfil

| Método e caminho | O que faz |
| :--- | :--- |
| `POST /api/auth/register` | Cria a conta de projetista, aberto, e já devolve o token como o login |
| `GET /api/users/me` | Perfil da sessão com os dados profissionais |
| `PUT /api/users/me` | Atualiza nome, CREA, UF, empresa e telefone; o e-mail não muda |
| `PUT /api/users/me/password` | Troca a senha informando a atual |

- O cadastro sempre cria o papel `user`; analistas são criados pelo administrador.
- E-mail único sem diferença de maiúsculas: repetido responde 409. A senha tem ao menos 8 caracteres, com letra e número.
- O CREA é só o número, e a UF vai no campo próprio. É obrigatório para o projetista e opcional para o analista.
- O nome e o CREA do dono saem em `technicalResponsible` no detalhe do projeto e no memorial em PDF.

Cada projeto pertence a quem o criou. O projetista vê só os próprios projetos; o analista lê os enviados que o gestor atribuiu a ele e não altera nenhum. Os projetos do seed pertencem a `user@ampere.com`, `projetista@ampere.com`, `joao@ampere.com`, `inativo@ampere.com` e `admin@ampere.com`. Detalhes em [`convencoes-back.md`](../../docs/tecnico/convencoes-back.md#dono-do-projeto).

### Resumo e Histórico do Projeto

`GET /api/projects/{id}` inclui, além dos dados técnicos, os valores usados no resumo:

| Campo | Regra |
| :--- | :--- |
| `technicalResponsible` | Nome e CREA do dono do projeto |
| `reviewCycle` | Número do envio para análise |
| `openFindingsCount` | Apontamentos `OPEN` ou `CONTESTED`; zero em projeto aprovado |
| `consumerUnitsCount` | Soma das quantidades dos grupos de unidades consumidoras |
| `demandKva` | Demanda do último cálculo; `null` enquanto não houver cálculo |
| `lastActivityAt` | Data do evento mais recente do histórico, inclusive o cálculo da demanda pedido pelo projetista; edição sem evento não conta. Sem eventos, usa `updatedAt` |
| `reviewDeadline` | Último dia do prazo de análise, já somados os dias suspensos; `null` fora de `UNDER_REVIEW` |
| `deadlineStatus` | `ON_TIME`, `DUE_TODAY` ou `OVERDUE`; `null` fora de `UNDER_REVIEW` |
| `daysRemaining` | Dias até o prazo, negativo quando atrasado. Em `UNDER_REVIEW` e enquanto reprovado (congelado: são os dias com que o reenvio volta à fila); `null` nos demais |
| `elapsedDays` | Dias corridos de análise, sem os suspensos; para na decisão. `null` antes do primeiro envio |
| `suspendedDays` | Dias em que o prazo ficou suspenso, a espera atual inclusive; `null` antes do primeiro envio |
| `reviewSuspended` | `true` quando reprovado aguardando correção: o prazo não corre |
| `approvalValidUntil` | Último dia de validade da aprovação (36 meses); continua preenchido em `EXPIRED`, `null` se nunca aprovado |
| `standards` | Normas aplicáveis vigentes antes do primeiro envio; depois dele, o par de normas e revisões gravado no cálculo da versão 1 |
| `applicableStandards` | As normas de `standards` numa linha, como "DIS-NOR-053 REV 06 e DIS-NOR-030 REV 07" |
| `standardsFixedAt` | Data da versão 1, em que as revisões foram fixadas; `submittedAt` enquanto a versão 1 não está gravada, e sempre no projeto enviado antes das versões; `null` antes do primeiro envio |

A listagem `GET /api/projects` traz `reviewDeadline`, `reviewSuspended` e `approvalValidUntil` com as mesmas regras, e `GET /api/projects/status-counts` conta `expired` à parte de `approved`.

Cada item da listagem traz também `reviewerId` e `reviewerName`, do analista responsável, `null` enquanto não houver. O parâmetro `reviewer` filtra pelo ID do analista, ou `none` para os projetos sem analista, como na fila; vale só para o `admin` e é ignorado para projetista e analista. ID inválido, inexistente ou de quem não analisa responde 400. `GET /api/projects/export.csv` aceita o mesmo filtro e traz a coluna Analista, com "Sem analista" quando vazia.

O dono consulta o histórico do próprio projeto em `GET /api/projects/{id}/events?direction=DESC`. Analistas acessam o histórico dos projetos enviados; administradores, o de qualquer projeto. A regra é a mesma do detalhe. Outro projetista recebe 404, sem revelar a existência do projeto.

### Gestão de Usuários

Restrita ao papel `admin` pelo `SecurityConfig`, sem prefixo de papel no caminho. `/api/users/me` continua aberto a todos os papéis.

| Método e caminho | O que faz |
| :--- | :--- |
| `GET /api/users` | Lista em ordem de nome, paginada; `search` busca no nome e no e-mail sem acentos, `role` filtra por `user`, `reviewer` ou `admin`, `active` pela situação, `mustChangePassword` pela troca de senha pendente e `inactiveDays` (1 ou mais) por último login há mais de N dias ou nunca feito |
| `POST /api/users` | Cria a conta com nome, e-mail e papel; devolve a senha temporária |
| `PUT /api/users/{id}` | Substitui nome, papel e situação (`active`), os três obrigatórios; é por aqui que se desativa e reativa. O e-mail não muda |
| `POST /api/users/{id}/password-reset` | Gera uma nova senha temporária |

- A senha temporária só sai em `data.temporaryPassword`, na resposta da criação e da redefinição. Não há e-mail: o administrador a repassa.
- Com senha temporária, `mustChangePassword` vem `true` no login e em `/api/auth/me`, até a troca em `PUT /api/users/me/password`. Enquanto isso, só a troca, `GET /api/users/me` e `GET /api/auth/me` respondem; as outras rotas devolvem 403 com `code: "PASSWORD_CHANGE_REQUIRED"`, também numa sessão já aberta quando o administrador redefine a senha.
- Conta inativa recebe 403 no login, com *"Conta desativada. Procure a Neoenergia."*, mas só se a senha estiver certa. O token já emitido passa a responder 401 com a mesma mensagem: o filtro do JWT relê a situação e o papel da conta a cada requisição. Papel alterado e conta inexistente também derrubam o token, com a mensagem de sessão expirada.
- A redefinição de senha não derruba o token já aberto. Para cortar o acesso na hora, desative a conta.
- O administrador não desativa a própria conta nem remove o próprio papel `admin` (400).
- Erros: 400 para dados ou filtro inválidos, 404 para usuário inexistente, 409 para e-mail já cadastrado.

---

## Fila de Análise

`GET /api/review-queue` lista os projetos `UNDER_REVIEW`, com prazo de 30 dias corridos a partir do envio, suspenso enquanto o projeto fica reprovado (ver [Prazos e Validade](#prazos-e-validade)). Cada item traz `deadline`, `daysRemaining`, `elapsedDays` (dias corridos sem os suspensos) e `suspendedDays`. O contrato completo está no Swagger; os critérios que ele não explica:

| Parâmetro | Padrão | Valores |
| :--- | :--- | :--- |
| `search` | vazio | protocolo, projetista ou município, sem diferenciar maiúsculas ou acentos |
| `filter` | `ALL` | Em análise: `ALL`, `DUE_SOON` (vence hoje ou atrasado), `HIGH_DEMAND` (último cálculo acima de 50 kVA), `REANALYSIS` (dois ou mais envios). Decididos: `APPROVED` (inclui a aprovação vencida) e `REJECTED`, da decisão mais recente para a mais antiga quando a ordem é `deadline` |
| `sort` | `deadline` | `deadline` (prazo final, com a suspensão), `submittedAt` (data do último envio), `demand` (último cálculo) ou `warnings` (alertas do último cálculo) |
| `direction` | `ASC` | `ASC` ou `DESC`; o empate é desfeito pelo ID crescente |
| `reviewer` | vazio | ID do analista, ou `none` para os projetos sem analista |
| `state`, `municipality` | vazio | UFs e municípios; repita o parâmetro para mais de um |

Busca, filtro e ordenação valem antes da paginação. O analista vê só os projetos atribuídos a ele, e o parâmetro `reviewer` é ignorado para ele. `GET /api/review-queue/indicators` devolve os contadores, que não dependem desses parâmetros: os da fila inteira para o `admin` e os do próprio analista para o `reviewer`. `GET /api/review-queue/reviewers`, só do `admin`, lista os analistas do filtro `reviewer` e da atribuição. Quem foi desativado com projeto ainda em análise vem com `active: false`: entra no filtro, não na atribuição.

Cada item traz `status` e `reviewedAt` (nulo em análise). Nos decididos, `deadline` e `deadlineStatus` vêm nulos. Os indicadores trazem também `approved` e `rejected`, os decididos de cada filtro.

---

## Painel do Projetista

`GET /api/dashboard/designer?period=` responde só ao papel `user`; `reviewer` e `admin` recebem 403. `period` aceita `LAST_30_DAYS` (padrão), `LAST_90_DAYS` e `CURRENT_YEAR`, contados no fuso de Recife com o dia de hoje incluído.

| Bloco | Período | Regra |
| :--- | :--- | :--- |
| `actionRequired` | não | todo `REJECTED`, com a contagem de apontamentos `BLOCKING` em `OPEN` (pode ser 0), depois `DRAFT` sem alteração há mais de 15 dias, do mais parado ao menos |
| `underReview` | não | `UNDER_REVIEW` do prazo mais curto ao mais longo; `daysRemaining` negativo quando atrasado |
| `indicators` | sim | lidos do histórico (`ProjectEvent`), porque o reenvio sobrescreve `submittedAt` |
| `findingsRanking` | sim | apontamentos publicados, por etapa e item da norma, os 10 mais frequentes; o período vale pela data de criação do apontamento, não pela de publicação |

- `submitted` conta projetos com evento `SUBMITTED` no período; `RESUBMITTED` não entra.
- `firstReviewApprovalPercent` considera a primeira decisão de cada projeto que caiu no período: aprovado depois de um reenvio conta como reprovado na primeira análise. Nulo sem decisões no período.
- `averageDaysToApproval` vai do primeiro `SUBMITTED` ao `APPROVED`, em dias corridos; nulo sem aprovações. Aprovação sem `SUBMITTED` no histórico fica fora da média. `approvedDemand` soma o último cálculo de todos os aprovados no período.
- Cada item de `actionRequired` traz `version` (número do envio), `consumerUnits`, `rejectedAt` no reprovado e `pendingStage` no rascunho: a primeira etapa incompleta, na ordem unidades, cálculo atualizado e documentos; nula quando falta só enviar. Cada item de `underReview` traz `version`, e acima de 1 é reanálise.
- "Sem alteração" do rascunho usa `Project.updatedAt`. Editar grupos, cargas ou documentos e calcular a demanda também atualizam a data (`Project.touch()`).
- `hasSubmissions` diz se algum projeto do projetista já foi enviado (`submittedAt` preenchido), em qualquer data.

---

## Painel do Administrador

`GET /api/dashboard/admin` responde só ao papel `admin`; `user` e `reviewer` recebem 403. Os números são globais e não têm período.

| Bloco | Campos | Regra |
| :--- | :--- | :--- |
| `users` | `activeByRole`, `inactive`, `mustChangePassword`, `withoutAccess30Days` | `activeByRole` traz os três papéis, com 0 quando vazio. `withoutAccess30Days` conta só contas ativas sem login há mais de 30 dias ou nunca |
| `projects` | `draft`, `awaitingSubmission`, `underReview`, `rejected` | Projetos de todos os projetistas; `underReview` conta só os enviados |
| `queue` | `unassigned`, `dueIn3Days`, `overdue`, `byReviewer` | Prazo pela regra da fila (`Project.deadlineStatus`); `dueIn3Days` vai de hoje a 3 dias e exclui os atrasados |

- `byReviewer` lista os analistas e administradores ativos, mesmo sem carga, e também quem foi desativado com projetos ainda atribuídos, com `active: false`.
- Os atalhos do bloco `users` abrem `GET /api/users` com `mustChangePassword=true`, `active=false` ou `active=true&inactiveDays=30`. A tabela de projetos ativos usa `GET /api/projects?status=DRAFT&status=AWAITING_SUBMISSION&status=UNDER_REVIEW&status=REJECTED`, com `search` e `owner`.

---

## Painel do Analista

> Implementado na #137 (AT01-US17). O front valida a resposta com `services/dashboard/schemas/review-dashboard.schema.ts`, e o Painel do analista e o do gestor mostram os indicadores no fim da coluna de acompanhamento. "Meus Pareceres" saiu em 20/11: os projetos decididos do analista vêm de `GET /api/review-queue` com `filter=APPROVED` ou `REJECTED`, e `GET /api/review-queue/mine` não é mais necessário.

### Escopo por Papel

| Papel | Indicadores |
| :--- | :--- |
| `reviewer` | Só os projetos atribuídos a ele, incluídos os que ele já decidiu |
| `admin` | A equipe inteira |
| `user` | 403 |

A regra é a mesma da fila (#255): o analista não alcança projeto sem analista ou de outro analista. Todo projeto citado na resposta abre para quem pediu. O escopo segue a atribuição atual: o projeto reatribuído leva o histórico para o novo analista.

### Indicadores

`GET /api/dashboard/review?period=` responde a `reviewer` e `admin`; o projetista recebe 403 do `SecurityConfig` e do service. `period` aceita `LAST_30_DAYS` (padrão), `LAST_90_DAYS` e `CURRENT_YEAR`, contados no fuso de Recife com o dia de hoje incluído, como no painel do projetista. Os eventos vêm do histórico (`ProjectEvent`), porque o reenvio sobrescreve `submittedAt`.

A resposta é `{ data: { ... } }`, sem paginação:

| Campo | Período | Regra |
| :--- | :--- | :--- |
| `totals.received` | sim | Projetos distintos com `SUBMITTED` ou `RESUBMITTED` no período |
| `totals.approved`, `totals.rejected` | sim | Projetos distintos com `APPROVED` ou `REJECTED` no período |
| `totals.underReview` | não | Projetos em `UNDER_REVIEW` hoje |
| `averageReviewDays` | sim | Média, com 1 casa, dos dias corridos do envio ou reenvio até a decisão do mesmo ciclo, para cada decisão no período; nulo sem decisões. Decisão sem envio registrado fica de fora |
| `averageCycleDays` | sim | Média, com 1 casa, do primeiro `SUBMITTED` ao `APPROVED`, para as aprovações no período; nulo sem aprovações |
| `weekly[]` | sim | Uma entrada por semana que toca o período, da mais antiga à mais recente, inclusive as vazias. `weekStart` é a segunda-feira (`YYYY-MM-DD`), `received` conta os eventos `SUBMITTED` e `RESUBMITTED` da semana e `decided` os `APPROVED` e `REJECTED` |
| `monthlyRejection[]` | sim | Uma entrada por mês que toca o período (`month` em `YYYY-MM`). `rejectionPercent` é reprovações sobre decisões do mês, de 0 a 100, com 1 casa; nulo no mês sem decisões. A primeira semana e o primeiro mês contam só os eventos a partir do início do período |
| `deadlines.met`, `deadlines.overdue` | sim | Decisões no período tomadas até o prazo ou depois dele. Os dias usados somam, ciclo a ciclo, do envio à decisão; até 30 cumpre. A espera pela correção não conta, como no prazo da fila |
| `findingsRanking[]` | sim | Apontamentos publicados, por etapa (`stage`) e item da norma (`standardItem`, nulo sem item), os 10 mais frequentes, com `total`. O período vale pela data de criação do apontamento. `projects[]` traz os projetos distintos que receberam o item, com `id`, `name` e `protocol`, em ordem de protocolo |
| `municipalities[]` | sim | Os 5 municípios com mais projetos recebidos no período, com `municipality`, `state` e `total`; o empate sai pelo nome |
| `repeatedRejections[]` | sim | Projetos com duas ou mais reprovações no histórico e a última delas no período, com `id`, `name`, `protocol` e `rejections` (sempre 2 ou mais), do maior número ao menor e depois por protocolo |
| `alertsByCategory[]` | sim | Projetos recebidos no período por categoria da edificação (`RESIDENTIAL_MULTIFAMILY`, `NON_RESIDENTIAL`, `MIXED`), com `projects` e `alerts`, a soma dos alertas do cálculo da versão do último envio no período; projeto sem `ProjectVersion` (base anterior ao `ProjectVersionBackfill`) entra com 0 alertas. Só as categorias com projeto |

- `id` sai como string, como no resto da API.
- Os números do `reviewer` e do `admin` usam as mesmas regras; muda só o conjunto de projetos.
- Os totais contam projetos distintos e as semanas contam eventos: o projeto enviado e reenviado no período conta uma vez em `totals.received` e duas em `weekly[]`.

## Análise Técnica e Apontamentos

O papel `reviewer` representa o analista, e o `admin` faz tudo o que ele faz. Um projeto `UNDER_REVIEW` tem um único analista responsável, definido pelo gestor, ou de volta a quem reprovou no reenvio: o analista não assume projeto sozinho. As rotas de escrita da análise são restritas a `reviewer` e `admin` pelo `SecurityConfig`.

| Método e caminho | Quem usa | Regra principal |
| :--- | :--- | :--- |
| `POST /api/projects/{id}/review` | Analista atribuído | Abre a análise; responde 404 ao analista que não é o responsável e 403 ao `admin` que não é o responsável ou é o dono do projeto |
| `GET /api/projects/{id}/findings` | Dono ou analista | Lista na ordem de criação; o dono não vê rascunhos |
| `POST /api/projects/{id}/findings` | Analista atribuído | Cria um apontamento `DRAFT` no ciclo atual |
| `PUT /api/projects/{id}/findings/{findingId}` | Analista atribuído | Altera só apontamento `DRAFT` |
| `DELETE /api/projects/{id}/findings/{findingId}` | Analista atribuído | Exclui só apontamento `DRAFT` |
| `POST /api/projects/{id}/decision` | Analista atribuído | Aprova ou reprova e publica os rascunhos como `OPEN` |
| `POST /api/projects/{id}/findings/{findingId}/resolution` | Analista atribuído | Na reanálise, aceita ou reabre apontamento de ciclo anterior |
| `GET /api/projects/{id}/documents/{documentId}/file` | Dono ou analista | Devolve o PDF; vale a mesma regra de leitura do projeto |

### Distribuição

| Método e caminho | Quem usa | Regra principal |
| :--- | :--- | :--- |
| `PUT /api/review-queue/assignment` | `admin` | Atribui ou reatribui vários projetos; responde 204 |

- **Envio.** O projeto fica sem responsável na fila até o gestor atribuir.
- **Reenvio.** Volta para quem reprovou. Se essa pessoa não puder mais analisar, fica sem responsável.
- **Lote.** Tudo ou nada: `{ "projectIds": ["12", "15"], "reviewerId": "7" }`. Os apontamentos em rascunho passam para o novo analista; os publicados ficam com o autor. Repetir o analista atual não gera evento.
- **Dono.** Ninguém recebe o próprio projeto: o lote responde 422.

Toda atribuição grava um evento `ASSIGNED`, com o gestor como autor, ou sem autor quando o reenvio volta a quem reprovou.

### Contrato do Apontamento

```json
{
  "severity": "BLOCKING",
  "stage": "DOCUMENTS",
  "consumerUnitGroupId": null,
  "calculationStepCode": null,
  "documentType": "ART",
  "description": "A ART não traz a assinatura do responsável técnico.",
  "standardItem": "DIS-NOR-053, item 6.17"
}
```

- `severity`: `BLOCKING` ou `ADJUSTMENT`. `stage`: `PROJECT_DATA`, `CONSUMER_UNITS`, `CALCULATION` ou `DOCUMENTS`.
- A referência é opcional e só vale na sua etapa: grupo em `CONSUMER_UNITS`, parcela do cálculo em `CALCULATION`, tipo de documento em `DOCUMENTS`. Referência fora da etapa responde 400.
- A resposta acrescenta autor, data, ciclo (`version`) e `status`: `DRAFT`, `OPEN`, `FIXED`, `CONTESTED` ou `RESOLVED`.

### Decisão e Reanálise

`POST /decision` recebe `{"decision": "APPROVE" | "REJECT", "opinion": "..."}`, com parecer obrigatório de até 2.000 caracteres.

- Qualquer decisão responde 422 enquanto houver resposta do projetista (`FIXED` ou `CONTESTED`) a avaliar: o analista aceita ou reabre antes.
- `APPROVE` responde 422 se houver apontamento `BLOCKING` em `DRAFT` ou `OPEN`.
- Ajuste não resolvido em projeto aprovado é ressalva: fica `OPEN`, sem status próprio, e o projetista não responde. O evento `APPROVED` e a notificação trazem o número de ressalvas.
- `REJECT` responde 422 se não houver apontamento pendente: rascunho do ciclo atual ou apontamento reaberto.
- A decisão grava `reviewedAt` e o parecer, e publica os rascunhos como `OPEN`.
- A contagem de pendências da listagem do projetista ignora rascunhos e projetos aprovados.
- `/resolution` recebe `{"resolution": "ACCEPT"}` para `RESOLVED` ou `{"resolution": "REOPEN"}` para `OPEN`, só para apontamentos de ciclos anteriores.

Projeto de outro dono ou inexistente responde 404; papel ou analista errado, 403; atribuição ou estado em conflito, 409; regra da decisão, 422.

### Correção e Reenvio

O projeto `REJECTED` volta a ser editável pelo dono: dados, grupos, cálculo e documentos. Editar não muda a situação; o projeto segue `REJECTED` até o reenvio. Excluir continua só em `DRAFT`.

| Método e caminho | Quem usa | Regra principal |
| :--- | :--- | :--- |
| `PUT /api/projects/{id}/findings/{findingId}/response` | Dono | Marca o apontamento como `FIXED` ou `CONTESTED` |
| `GET /api/projects/{id}/submission` | Dono ou analista | Checklist com `unansweredBlocking` e `requiresChangeSummary` |
| `POST /api/projects/{id}/submission` | Dono | Envia ou reenvia; no reenvio, exige `{"changeSummary": "..."}` |

- `/response` recebe `{"status": "FIXED" | "CONTESTED", "response": "..."}`, com até 2.000 caracteres. A justificativa é obrigatória em `CONTESTED`.
- Responde-se a qualquer apontamento publicado e não aceito, inclusive o reaberto de ciclo anterior. A última resposta vale.
- `unansweredBlocking` conta os apontamentos `BLOCKING` em `OPEN`; com algum, `canSubmit` é `false` e o reenvio responde 422.
- O reenvio recalcula a demanda, grava o `changeSummary`, incrementa o `reviewCycle`, limpa o parecer e mantém o analista. O projeto entra na fila como reanálise.
- O detalhe do projeto expõe `reviewCycle` (a versão), `reviewOpinion` e `changeSummary`.

Projeto fora de `REJECTED` responde 409 no `/response`; apontamento em rascunho ou aceito, também 409.

### Prazos e Validade

Regras da US15, em `Project` (dias corridos no calendário de Recife):

- **Prazo de análise:** 30 dias a partir do envio. A reprovação suspende o prazo; o reenvio retoma a contagem com os dias que restavam. Reprovado no 12º dia e reenviado 10 dias depois, o projeto volta à fila com 18 dias restantes e 10 dias suspensos.
- O reenvio grava `reviewClockStartedAt`, o envio recuado dos dias já usados, e soma a espera em `suspendedReviewDays`, a coluna por trás de `suspendedDays`. Ordenação e filtro `DUE_SOON` da fila usam esse início; linha anterior à US15, com a coluna nula, conta do `submittedAt`.
- Reprovado com o prazo já estourado volta à fila atrasado (`daysRemaining` negativo).
- O evento `RESUBMITTED` registra no histórico os dias suspensos e os restantes: *"Versão 2 reenviada para análise. Prazo suspenso por 10 dias; restam 18 dias."*
- **Validade da aprovação:** 36 meses a partir da aprovação (DIS-NOR-053, item 6.27.6). `approvalValidUntil` é o último dia válido; no dia seguinte a varredura diária passa o projeto a `EXPIRED` e grava o evento `EXPIRED` (*"Validade da aprovação encerrada em dd/mm/aaaa."*), sem autor.
- `EXPIRED` mantém tudo o que a aprovação congelou: versões, memorial, ressalvas e a regra de troca de papel do projetista tratam o projeto como aprovado.
- O `CHECK` de `project.status` e de `project_event.type` é reescrito a cada subida pelo `EnumCheckConstraints`, então o `ddl-auto=update` aceita `EXPIRED` em banco já populado.

---

### Versões e Verificação do Memorial

Cada envio grava uma versão imutável (`ProjectVersion`): número (o ciclo de análise), data, autor, resumo das alterações (vazio na primeira versão), o cálculo, uma cópia dos documentos e o memorial em PDF emitido naquele momento.

| Rota | Acesso | O que faz |
| :--- | :--- | :--- |
| `GET /api/projects/{id}/memorial` | Dono, analista, admin | Projeto enviado: devolve o PDF gravado na última versão, sem regerar. Rascunho ou projeto em correção: prévia com a marca "Prévia" e sem código de verificação |
| `GET /api/projects/{id}/versions` | Dono, analista, admin | Versões, da primeira à última, com demanda, documentos, SHA-256 e código. `approvalMemorial` traz o SHA-256, o código e a data do memorial da aprovação com ressalvas, ou `null` |
| `GET /api/projects/{id}/versions/{number}/memorial` | Dono, analista, admin | PDF gravado na versão |
| `GET /api/projects/{id}/versions/{number}/approval-memorial` | Dono, analista, admin | PDF do memorial da aprovação com ressalvas da versão. Versão sem ele responde 404 |
| `GET /api/projects/{id}/versions/{number}/documents/{type}/file` | Dono, analista, admin | PDF do documento como foi enviado na versão |
| `GET /api/projects/{id}/versions/compare?from=&to=` | Dono, analista, admin | Grupos `included`, `removed` e `changed`, dados da edificação em `building` e a demanda de cada versão. `from` maior que `to` responde 400 |
| `GET /api/memorial-verifications/{code}` | Analista, admin | Confere o código do rodapé do memorial ou da aba Autenticidade da planilha. `project` (id em texto, nome, projetista, município e situação) vem só para quem pode abrir o projeto |
| `POST /api/memorial-verifications` | Analista, admin | Recebe o PDF ou o XLSX (`multipart`, campo `file`) e confere se é idêntico ao emitido; no PDF, valida também a assinatura |

- Aprovação com ressalvas emite um segundo memorial da versão (`ApprovalMemorial`), com a seção "Ressalvas" (data da aprovação, analista e ajustes), SHA-256 e código próprios. É a única renderização depois do envio: o PDF é refeito na aprovação com o código de renderização vigente, a partir do cálculo da versão e dos grupos do projeto, congelados desde o envio, e fica gravado como o do envio. O memorial do envio continua em `/versions/{number}/memorial`; `/memorial` do projeto aprovado devolve o da aprovação, e a verificação confirma os dois.
- O `ProjectVersionGuard` instala, na inicialização, gatilhos que recusam `UPDATE` e `DELETE` nas tabelas de versão, na `approval_memorial` e na `issued_document`, inclusive por SQL direto. Só o reset dos cenários e a exclusão de rascunho (que leva as planilhas registradas dele) passam, com `ampere.version_cleanup` ligado na própria transação. Quem tem acesso de dono ao banco ainda pode remover os gatilhos.
- Regerar mudaria os bytes (o PDF leva a data de criação) e quebraria a verificação, por isso o PDF de uma versão só é lido, nunca refeito.
- O rodapé traz protocolo, versão, data do envio, o código de verificação e um QR code com o link da verificação (`FRONT_URL`). Os metadados do arquivo trazem título, projetista, protocolo, versão e normas aplicadas.
- O memorial emitido é assinado no padrão PAdES com o certificado do AMPERE, depois de carimbado o código. O certificado é autoassinado: o Adobe mostra o documento como assinado pelo AMPERE, com identidade desconhecida. Detalhes, chave e geração do PKCS12 em [`assinatura-documentos.md`](../../docs/tecnico/assinatura-documentos.md).
- O SHA-256 do PDF assinado fica na versão e no registro de documentos emitidos (`IssuedDocument`). O código (`XXXX-XXXX-XXXX-XXXX`) vem do SHA-256 de uma primeira renderização sem ele, pois o código impresso não pode entrar no próprio hash.
- A planilha de cálculo também entra no registro, a cada download, com código próprio na aba Autenticidade e no rodapé de impressão.
- A verificação responde `200` com `verified` verdadeiro, `documentType`, protocolo, versão, data do envio, `issuedAt` e `approvedAt` no memorial da aprovação com ressalvas (nulo nos demais), ou `verified` falso e só `signature` preenchido. No PDF enviado, `signature` diz se a assinatura é `VALID`, `INVALID`, `UNTRUSTED` (certificado fora da configuração) ou `ABSENT` (memorial anterior à assinatura, que continua verificável pelo hash de `project_version` ou `approval_memorial`). A confiança vem do certificado atual e de `SIGNING_TRUSTED_FINGERPRINTS`, nunca do banco: o PDF com linha em `issued_document` sempre exige `VALID`. A assinatura é lida dos bytes do arquivo, sem abrir o PDF nem descomprimir nada, e mais de um `/ByteRange` responde `INVALID` sem conferir nenhuma assinatura: um arquivo hostil custa uma leitura linear e no máximo uma conferência de CMS. Um arquivo com qualquer byte alterado não confirma, e isso inclui o PDF salvo de novo por um leitor ou por "imprimir como PDF".
- `GET /api/projects/{id}/calculation.xlsx` aceita 10 downloads por minuto por usuário autenticado, porque cada download registra uma linha em `issued_document`. Acima disso, responde `429` com `Retry-After` e não registra nada.
- O `POST` aceita 20 envios por minuto por usuário autenticado, contados depois da leitura do token e antes da leitura do arquivo. Acima disso, responde `429` com `Retry-After`. O contador fica em memória, por instância.
- Pelo código, `verified` confirma o documento, não o arquivo em mãos: um arquivo alterado mantém o código impresso. Só o envio do arquivo atesta a integridade.
- Cada alteração da comparação traz `field`, com o caminho (`quantity`, `items[MOTORS:Elevador].power`, pois cada item é identificado pela categoria e pela descrição, e renomear um item conta como troca), `label` em português, os valores crus em `from` e `to` e os valores de tela em `fromLabel` e `toLabel`.
- Na inicialização, projeto em análise ou aprovado sem versão recebe uma, com a data e o número do último envio, pois seus dados não mudaram desde então. Projeto reprovado antes das versões não recebe: seus dados podem já ter mudado, e o próximo reenvio grava a versão desse ciclo, sem as anteriores.
- Depois de atualizar um banco com os dados de demonstração, `SEED_RESET_SCENARIOS=true` recria os cenários com o histórico completo de versões.

---

## Notificações

Central do sino do cabeçalho, para projetista, analista e gestor. Sem e-mail. Cada notificação guarda destinatário, tipo, protocolo, texto, link da tela e data de leitura. Os endpoints valem para qualquer usuário autenticado e só enxergam as notificações do próprio usuário.

| Método e caminho | Regra principal |
| :--- | :--- |
| `GET /api/notifications` | Devolve `{ "unreadCount": 4, "items": [...] }`: as 50 mais recentes, da mais nova à mais antiga, e a contagem de todas as não lidas |
| `POST /api/notifications/{id}/read` | Marca uma como lida e devolve a notificação; repetir mantém a primeira leitura. Notificação de outro usuário ou inexistente responde 404 |
| `POST /api/notifications/read-all` | Marca todas como lidas; responde 204. Elas continuam na lista |

| Evento | Tipo | Destinatário | Link |
| :--- | :--- | :--- | :--- |
| Decisão de aprovar | `PROJECT_APPROVED` | Dono do projeto | `/projetos/{id}` |
| Decisão de reprovar ("reprovado com N apontamentos") | `PROJECT_REJECTED` | Dono do projeto | `/projetos/{id}/apontamentos` |
| Decisão de reprovar com apontamentos reabertos no ciclo ("N apontamentos reabertos") | `FINDING_REOPENED` | Dono do projeto | `/projetos/{id}/apontamentos` |
| Reenvio de projeto reprovado | `PROJECT_RESUBMITTED` | Analista atribuído | `/projetos/{id}` |
| Envio ou reenvio que deixa o projeto sem analista ("aguardando analista") | `PROJECT_UNASSIGNED` | Gestores ativos | `/projetos?status=UNDER_REVIEW&reviewer=none` |
| Prazo de análise vence em até 3 dias (hoje inclusive) | `REVIEW_DEADLINE_NEAR` | Analista atribuído | `/projetos/{id}` |
| Prazo de análise vencido | `REVIEW_OVERDUE` | Analista atribuído | `/projetos/{id}` |
| Aprovação expira em até 30 dias (36 meses após a aprovação) | `APPROVAL_EXPIRING` | Dono do projeto | `/projetos/{id}` |

- As cinco primeiras nascem na transação da operação que as causa (decisão ou envio). A reabertura só avisa na reprovação: antes disso o projetista não pode responder, e o analista ainda pode aceitar o apontamento. Sem destinatário (projeto sem dono, ou sem analista atribuído), nada é gerado.
- As três últimas não têm ação do usuário: `NotificationScheduler` varre os projetos todo dia às 06:00 (horário de Recife) e a cada subida da API, para recuperar uma varredura perdida. A varredura primeiro expira as aprovações vencidas (`ApprovalExpiryService`) e depois gera os avisos, então projeto `EXPIRED` não recebe `APPROVAL_EXPIRING`. `NOTIFICATIONS_CRON` troca o horário e `-` desliga as duas. Cada aviso sai uma vez por projeto, tipo e ciclo de análise, então rodar a varredura de novo não repete nada. O prazo é o de `Project.reviewDeadline`, com a suspensão da US15.
- `PROJECT_UNASSIGNED` sai uma vez por projeto, gestor e ciclo de análise. Quando o gestor atribui o projeto, o aviso fica lido para todos os gestores: continua no histórico, mas sem nada a fazer.
- O contador some quando as notificações são lidas, mas elas continuam na lista.

---

## Variáveis de Ambiente

| Variável | Obrigatória | Padrão | Descrição |
| :--- | :--- | :--- | :--- |
| `DATABASE_URL` | Sim | `jdbc:postgresql://localhost:5432/ampere` | URL JDBC, com o prefixo `jdbc:`. Usuário e senha ficam em variáveis separadas |
| `DATABASE_USER` | Sim | `ampere` | Usuário do banco |
| `DATABASE_PASSWORD` | Sim | `ampere` | Senha do banco |
| `SERVER_PORT` | Não | `8080` | Porta da API |
| `JWT_SECRET` | Em produção | | Assina o token; mínimo de 32 caracteres. Sem ela o profile `prod` não sobe. Fora de produção, a API gera uma chave por execução |
| `JWT_EXPIRATION` | Não | `8h` | Validade do token |
| `CORS_ALLOWED_ORIGINS` | Não | vazio | Origens externas que podem chamar a API, separadas por vírgula. Aceita padrão: `https://ampere-virid.vercel.app,https://*-igrph.vercel.app`. Vazio: apenas a mesma origem |
| `CORS_PREVIEW_ORIGINS` | Não | `https://ampere-*-igrph.vercel.app` | Deploy previews do front na Vercel, somados a `CORS_ALLOWED_ORIGINS`. O padrão cobre `ampere-<hash>-igrph.vercel.app` e `ampere-git-<branch>-igrph.vercel.app` |
| `SIGNING_KEYSTORE` | Em produção | | PKCS12 do certificado do AMPERE em base64, que assina os memoriais. Sem ela o profile `prod` não sobe. Fora de produção, a API gera um certificado efêmero por execução e avisa no log |
| `SIGNING_KEYSTORE_PASSWORD` | Com `SIGNING_KEYSTORE` | | Senha do PKCS12 |
| `SIGNING_TRUSTED_FINGERPRINTS` | Não | vazio | SHA-256 dos certificados aposentados, separados por vírgula, aceitos com o atual na verificação do PDF. Aceita o formato do `openssl` (`AB:CD:...`). Valor que não é um SHA-256 impede a subida |
| `FRONT_URL` | Em produção | `http://localhost:5173` | Origem do front, base do link de verificação e do QR code dos documentos. No profile `prod`, ausente, sem `https` ou apontando para `localhost`, a API não sobe. Em produção: `https://ampere-virid.vercel.app` |
| `NOTIFICATIONS_CRON` | Não | `0 0 6 * * *` | Horário da varredura diária de prazos e validade das notificações (cron do Spring, fuso de Recife). `-` desliga, inclusive a varredura ao subir |
| `DDL_AUTO` | Não | `update` | Alavanca de recuperação de schema. `create` apaga e recria o schema a cada inicialização; use uma vez e **remova a variável** |

Gerar um segredo:

```bash
openssl rand -base64 48
```

---

## Estrutura de Camadas

```
src/main/java/br/com/ampere/
├── controller/   → HTTP: validação de entrada, chama services
├── service/      → regras de negócio e orquestração
├── domain/       → classes de domínio (entidades persistidas)
├── repository/   → acesso ao banco (Spring Data)
├── dto/          → entrada e saída da API
├── error/        → exceções de domínio e tradução para HTTP
└── config/       → configuração e bootstrap
```

Cada fatia (projetos, grupos, cálculo, envio, análise e tabelas normativas) cobre as quatro camadas: domínio, persistência, serviço e controller.

São **nove** classes de domínio persistidas, acima do mínimo de três da disciplina: `Project`, `BuildingType` (abstrata, com `ResidentialMultifamily`, `NonResidential` e `Mixed`), `ConsumerUnitGroup` (abstrata, com `ResidentialGroup`, `LoadGroup` e `EvChargingGroup`), `Calculation`, `NormativeTable`, `ProjectDocument`, `Standard`, `Finding` e `User`. Cada subclasse de `BuildingType` sobrescreve `demandRules()`, que define a norma aplicável de cada projeto.

---

## Limitações

- Sem migrations versionadas: o Hibernate cria o schema a partir das entidades. Schema defasado e recuperação: [Quando travar](../../docs/tecnico/convencoes-back.md#quando-travar)
- As rotas que ainda não possuem regra explícita aceitam qualquer usuário autenticado

---

## Documentação

| Documento | Conteúdo |
| :--- | :--- |
| [Convenções](../../docs/tecnico/convencoes-back.md) | nomenclatura, pacotes, o que cada camada pode importar, Lombok, diagnóstico |

Documentação técnica: [`docs/tecnico/README.md`](../../docs/tecnico/README.md)
README central: [`README.md`](../../README.md)
