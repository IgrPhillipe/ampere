# Motor de Cálculo: Entradas e Saídas

Especificação dos parâmetros recebidos e das saídas produzidas pelo sistema, derivada da DIS-NOR-053 REV 06, da DIS-NOR-030 REV 07 e do protótipo LO-FI.

A metodologia completa, as tabelas paramétricas, as divergências entre as normas e o procedimento de verificação estão em [`fontes-normativas.md`](fontes-normativas.md).

**Fontes primárias:**

- **DIS-NOR-053 REV 06**: Edificações com Múltiplas Unidades Consumidoras até 34,5 kV. Neoenergia, 09/09/2025. Estrutura do cálculo e método da área útil no Anexo I, p. 106.
- **DIS-NOR-030 REV 07**: Tensão Secundária a Edificações Individuais. Neoenergia, 17/04/2026. Método da carga instalada no item 6.27, p. 47.

Ambas indicadas pela Neoenergia.

---

## Estrutura do Cálculo

**Todas as demandas são expressas em kVA.** Não há conversão final de kW para kVA: cada parcela já sai em kVA, com os fatores de potência que a DIS-NOR-030 define por parcela.

```
Ded = Drf + Ds + Dc + Dve   [kVA]
```

| Componente | Definição                                       | Método                                       |
| :--------- | :---------------------------------------------- | :------------------------------------------- |
| **Drf**    | Demanda dos apartamentos residenciais           | Área útil, DIS-NOR-053, Anexo I              |
| **Ds**     | Demanda do condomínio (áreas comuns e serviços) | Carga instalada, DIS-NOR-030, item 6.27      |
| **Dc**     | Demanda das cargas comerciais                   | Carga instalada, DIS-NOR-030, item 6.27      |
| **Dve**    | Demanda dos carregadores de veículos elétricos  | Fator de demanda do item 6.26 da DIS-NOR-053 |

A norma usa três notações para a mesma grandeza, e o motor reconhece as três ao conferir contra os exemplos: `Ded` na metodologia (Anexo I, p. 106), `Dte` no agrupamento de torres ou blocos (Anexo I, item 9) e `Df = (Dr × Fr) + Ds` nos exemplos resolvidos, que tratam do caso sem cargas comerciais nem recarga. O nome canônico no sistema é `Ded`.

> **Fonte:** DIS-NOR-053 REV 06, Anexo I, p. 106; DIS-NOR-030 REV 07, item 6.27, p. 47

---

## Entradas

### 1. Parâmetros Normativos: Área Administrativa

**Os valores das tabelas normativas não são extraídos de PDF nem embutidos no código. São cadastrados manualmente em uma área administrativa do sistema.**

A extração automática de texto de PDF não é confiável para transcrever valor: perde índices de fórmula, embaralha colunas de tabela e falha em silêncio, devolvendo número plausível e errado. Nenhuma revisão de norma entra no sistema por esse caminho.

Cada tabela é cadastrada com:

| Campo                             | Descrição                                                      |
| :-------------------------------- | :------------------------------------------------------------- |
| Norma e revisão                   | Ex.: DIS-NOR-053, REV 06                                       |
| Data de aprovação da revisão      | Do cabeçalho da própria norma                                  |
| Identificação da tabela           | Ex.: Quadro 35, Tabela 14                                      |
| Item e página de origem           | Página **impressa no rodapé da norma**, não a do leitor de PDF |
| Linhas da tabela                  | Faixa ou chave, e o valor correspondente                       |
| Responsável e data do cadastro    | Autor e data da digitação                                      |
| Responsável e data da conferência | Segunda leitura independente, obrigatória                      |
| Situação                          | Aguardando Revisão, Vigente ou Substituída                             |

Regras da área administrativa:

- **Dupla leitura obrigatória.** Uma revisão só sai de rascunho após conferência por pessoa diferente de quem cadastrou.
- **Só quem cadastrou altera o rascunho.** Quem confere lê o que foi digitado e aprova a versão que leu; o que mudar depois volta para a conferência. Excluir o rascunho é de quem cadastrou ou do gestor, para que um rascunho abandonado não trave a tabela.
- **Uma revisão pendente por tabela.** Outra revisão da mesma tabela só entra depois que a pendente for aprovada ou excluída. O banco garante a regra também para dois cadastros no mesmo instante.
- **Os cinco exemplos do Anexo I são o portão de publicação.** Antes de publicar uma revisão, o sistema executa os cinco exemplos resolvidos da norma com os parâmetros recém-cadastrados. Se algum deixar de fechar, a revisão não é publicada, o que barra erro de digitação nos parâmetros.
- **Revisão publicada não é editada.** Norma nova gera revisão nova, e a anterior passa a substituída. Cálculo antigo continua apontando para a revisão sob a qual foi feito.
- **Uma linha por tabela na listagem.** A linha mostra a revisão vigente ou, se a tabela nunca foi publicada, a aguardando revisão. Quando a vigente tem um rascunho aguardando aprovação, a linha ganha o selo "Revisão Pendente". O clique na linha ou no card abre a revisão que a linha mostra; só a ação "Revisar" ou "Editar" e a barra de atenção levam ao rascunho. As substituídas saem da listagem e ficam no histórico.
- **Filtro e busca por tabela.** Uma tabela entra quando uma mesma revisão dela tem a situação filtrada e o termo buscado. A linha mostra a primeira dessas revisões nesta ordem: vigente, aguardando revisão, substituída mais recente. No filtro "Substituída", a linha mostra a revisão antiga como ela era, sem o selo de pendência.
- **Histórico das revisões.** A tabela lista as revisões do mesmo código, as aguardando revisão primeiro e as publicadas da mais recente à mais antiga, com quem cadastrou, quem aprovou e a vigência: "10/07/2026 a 15/11/2026" na substituída, da aprovação dela à da revisão seguinte, e "Desde 15/11/2026" na vigente. Qualquer revisão abre na própria tela pelo botão "Abrir", em leitura; só o rascunho abre editável para quem o cadastrou. O comparativo mostra as linhas de duas delas: incluídas, removidas e alteradas.

Tabelas a cadastrar:

| Tabela           | Norma | Conteúdo                                               |
| :--------------- | :---- | :----------------------------------------------------- |
| Quadro 35        | 053   | Demanda do apartamento por faixa de área útil          |
| Quadro 36        | 053   | Fator de coincidência por número de apartamentos       |
| Quadro 37        | 053   | Fator de segurança por faixa de demanda residencial    |
| Quadro 33        | 053   | Fator de demanda do agrupamento de estações de recarga |
| Tabelas 1 e 2    | 053   | Mínimo por tensão, ramal de entrada e proteção         |
| Tabelas 6 e 22   | 030   | Fator de demanda de iluminação e tomadas               |
| Tabelas 7, 8 e 9 | 030   | Fator de demanda de aquecimento, lavagem e cocção      |
| Tabelas 11 e 12  | 030   | Potência e fator de demanda de condicionadores de ar   |
| Tabela 13        | 030   | Fator de demanda de estações de recarga individuais    |
| Tabela 14        | 030   | Fator de demanda de motores                            |
| Tabela 15        | 030   | Fator de demanda de equipamentos especiais             |
| Tabela 16        | 030   | Fator de demanda de bombas e hidromassagem             |
| Tabela 18        | 030   | Conversão de potência de motor monofásico em CV/HP para kW e kVA |
| Tabela 19        | 030   | Conversão de potência de motor trifásico em CV/HP para kW e kVA  |

> A DIS-NOR-053 teve sete revisões em menos de quatro anos, e a DIS-NOR-030 passou da REV 06 para a REV 07 em cinco meses. As duas revisam de forma independente, e **cada cálculo registra as duas revisões aplicadas**.

---

### 2. Identificação e Classificação da Edificação

**Dados administrativos**

| Parâmetro            | Observação                           |
| :------------------- | :----------------------------------- |
| Nome do projeto      | Livre                                |
| Endereço e município | Define a jurisdição da distribuidora |
| Nº do protocolo      | Gerado pelo sistema                  |

**Parâmetros técnicos.** Determinam o método e as tabelas aplicáveis. O sistema deriva a regra; o projetista não escolhe a tabela.

| Parâmetro                  | Motivo                                                           | Fonte                          |
| :------------------------- | :--------------------------------------------------------------- | :----------------------------- |
| **Tipo de edificação**     | Define o método de cálculo aplicável                             | DIS-NOR-053, itens 6.22 a 6.25 |
| **Tensão de fornecimento** | Determina o valor mínimo normativo que pode sobrepor o resultado | DIS-NOR-053, Anexo I, item 8   |
| **Tipo de ligação**        | Monofásico ou trifásico                                          | DIS-NOR-030, itens 6.27 e 6.28 |
| **Padrão de entrada**      | Medição coletiva agrupada ou individual por unidade              | DIS-NOR-053, item 6.17         |
| **Nº de pavimentos**       | Caracterização do porte, usada nas validações                    |                                |

**Tipos de edificação e métodos correspondentes:**

| Tipo                                              | Método aplicado                                                                                                     | Item da 053     |
| :------------------------------------------------ | :------------------------------------------------------------------------------------------------------------------ | :-------------- |
| Residencial coletivo                              | Área útil para as unidades; carga instalada para os serviços do condomínio                                          | 6.22.1 e 6.22.4 |
| Não residencial (comercial, industrial)           | Carga instalada, no total e por unidade                                                                             | 6.23.1          |
| Misto (residencial + comercial)                   | Cada parte pelo método próprio, somadas                                                                             | 6.24.1          |
| Smart / Studio / Home Studio acima de 15 unidades | Área útil com fator de coincidência fixo de **90%**, independente do número de unidades. Carga instalada é opcional | **6.25.1**      |
| Com carregador veicular                           | Demanda da área útil somada à da estação de recarga, com o fator de coincidência do item 6.26                       | 6.22.2          |

> Além da demanda da edificação, o **item 6.22.3** exige um segundo cálculo: a demanda individual de cada apartamento pelo método da carga instalada, usada para definir a categoria de fornecimento da unidade. São dois cálculos distintos sobre o mesmo prédio.

---

### 3. Grupos Residenciais: Método da Área Útil (para Calcular Drf)

Dados inseridos por **grupo de unidades**, que reúne unidades de mesma área. A importação por planilha `.xlsx` é alternativa ao preenchimento manual.

| Parâmetro                           | Motivo                                                     | Fonte                                   |
| :---------------------------------- | :--------------------------------------------------------- | :-------------------------------------- |
| **Nome do grupo**                   | Ex.: "Apartamento tipo A"                                  |                                         |
| **Área útil (m²)**                  | Determina a demanda unitária pelo Quadro 35                | DIS-NOR-053, Anexo I, Quadro 35, p. 107 |
| **Quantidade de unidades do grupo** | Multiplica a demanda unitária                              | DIS-NOR-053, Anexo I, itens 1.3 e 2     |
| **Tipo de unidade** (Smart/Studio?) | Acima de 15 unidades, força o fator de coincidência de 90% | DIS-NOR-053, item 6.25.1                |
| **Ligação da unidade**              | Monofásica ou trifásica, de cada apartamento               | DIS-NOR-030, itens 6.27 e 6.28.1        |
| **Carga instalada por unidade**     | Monofásico: carga total declarada                          | DIS-NOR-030, item 6.28.1                |
| **Cargas da unidade**               | Trifásico: cargas por parcela (a a i); a carga instalada é a soma | DIS-NOR-030, item 6.27           |
| **Cômodos e corredores**            | Trifásico: um ponto de luz de 100 W em cada, mínimo de iluminação | DIS-NOR-030, itens 6.26.1.1 e 6.27.1.1 |

Sequência aplicada, na ordem do Anexo I:

```
D   = Demanda(1) × NºAptos(1) + … + Demanda(n) × NºAptos(n)
Dtr = D × Fc
Drf = Dr × Fr
```

Pontos que afetam a implementação:

- **`Fc` é da edificação inteira, não do grupo** (Anexo I, item 3). O agrupamento por área útil serve apenas para obter a demanda unitária de cada tipo. O fator de coincidência vem do total de apartamentos residenciais do prédio.
- **A ligação da unidade não é a da edificação.** Um prédio pode ter apartamentos monofásicos e trifásicos. A ligação do prédio (seção 2) continua definindo a entrada: corrente projetada e Tabelas 1 e 2.
- **`Fr` é recomendado, não fixo** (Anexo I, item 5). O Quadro 37 traz o valor recomendado por faixa de `Dr`, e a norma admite fator maior "desde que apresentada uma justificativa". É saída derivada por padrão e **entrada opcional acompanhada de justificativa**, registrada no memorial.

Para empreendimentos com **mais de uma torre ou bloco**, vale o Anexo I, item 9: as cargas são agrupadas antes dos fatores, e o fator de coincidência sai do somatório dos apartamentos alimentados pelo mesmo transformador ou quadro geral, não bloco a bloco.

#### Demanda Individual do Apartamento (Dind)

O item 6.22.3 da DIS-NOR-053 pede a demanda de cada apartamento pelo método da carga instalada, para definir a categoria de fornecimento da unidade. O motor a calcula na etapa `Dind`, depois de `Ded` e fora da soma da edificação.

| Ligação     | Demanda individual                                                        | Fonte                    |
| :---------- | :------------------------------------------------------------------------ | :----------------------- |
| Monofásica  | A própria carga instalada (kW): a categoria sai da carga instalada         | DIS-NOR-030, item 6.28.1 |
| Trifásica   | `D = a + b + … + i` sobre as cargas de uma unidade, motores pela Tabela 19 | DIS-NOR-030, item 6.27   |

- O valor da etapa é a maior demanda individual entre os apartamentos trifásicos, em kVA; o monofásico aparece só com a carga instalada, em kW. Os detalhes trazem cada grupo e as parcelas do trifásico.
- **Limite da baixa tensão:** unidade com carga instalada acima de **75 kW** não é atendida em tensão secundária (DIS-NOR-030, item 6.2.1). O grupo fica em Revisar e bloqueia o cálculo; a verificação `LOW_VOLTAGE_LIMIT` registra a maior carga por unidade.
- Apartamento trifásico em edificação de ligação monofásica gera o alerta `UNIT_CONNECTION`: a entrada do prédio não alimenta a unidade trifásica.
- **Carga mínima de iluminação e tomadas** (DIS-NOR-030, item 6.26.1.1, aplicado pelo 6.27.1.1, que remete por engano ao 6.25.7): no apartamento trifásico, cada item da parcela `a` diz se é iluminação ou tomadas. A iluminação declarada cobre 100 W por cômodo ou corredor; as tomadas cobrem o Total I + II da Tabela 5 pela área útil. Abaixo de um dos mínimos, o grupo fica em Revisar e bloqueia o cálculo. A demanda da parcela `a` não muda: continua a Tabela 6 sobre o total.
- A **DIS-NOR-030, Exemplo 3** (p. 52 a 55) chega a 25,90 kVA. O motor dá 26,58 kVA para as mesmas cargas: o exemplo põe o forno na parcela d, usa fator de potência 1,00 em d (o item 6.27.4 pede 0,92) e arredonda a e g para cima.
- **Carga instalada dos motores:** potência absorvida em kW da Tabela 19 (trifásico) ou 18 (monofásico), a mesma linha que dá o kVA da parcela `g`, e não a conversão da placa (1 CV = 0,7355 kW). A carga do apartamento, o limite de 75 kW, a validação dos grupos e o cálculo usam o mesmo valor.
- **Carga instalada dos condicionadores:** declarados em BTU/h, os condicionadores entram com o W da Tabela 11 na carga instalada e com o VA na parcela `f`. Em kW, vale o dado do fabricante (nota 1 da Tabela 11), com fator de potência 1,00 na parcela `f`.
- O mesmo Exemplo 3 soma 36,10 kW de carga instalada, e o motor também: 2 condicionadores de 14.000 BTU/h lidos na linha de 15.000 (2 × 1.900 W na carga, 2 × 2.100 VA na parcela `f`) e 2 motores de 1 cv (2 × 1.050 W).

---

### 4. Áreas de Serviço e Cargas Comerciais: Método da Carga Instalada (Ds e Dc)

A DIS-NOR-053 remete à DIS-NOR-030 para este cálculo. A fórmula da DIS-NOR-030 REV 07, item 6.27, p. 47, tem **nove parcelas**:

```
D = a + b + c + d + e + f + g + h + i   [kVA]
```

| Parcela | Categoria de carga                                    | Fator de demanda                                               | Fator de potência                                                                           |
| :------ | :---------------------------------------------------- | :------------------------------------------------------------- | :------------------------------------------------------------------------------------------ |
| **a**   | Iluminação e tomadas                                  | Tabela 6 (residencial, sobre o total); Tabela 22 (demais ocupações) | Residencial trifásico 1,00 (6.27.1.1); demais: tomadas 1,00; fluorescente, néon ou vapor de sódio 0,95; fluorescente compacta e LED 0,80 |
| **b**   | Chuveiros, torneiras, aquecedores de passagem, ferros | Tabela 7; 1,00 em vestiários                                   | 1,00                                                                                        |
| **c**   | Aquecedor central ou de acumulação                    | Tabela 8                                                       | 1,00                                                                                        |
| **d**   | Secadora, lava-roupas, lava-louças, micro-ondas       | Tabela 9                                                       | **0,92** ou conforme fabricante                                                             |
| **e**   | Fornos e fogões elétricos                             | Tabela 9                                                       | 1,00                                                                                        |
| **f**   | Condicionadores de ar                                 | Tabela 12; potência por aparelho na Tabela 11                  | capacidade em BTU/h pela Tabela 11: VA na demanda, W na carga instalada; potência do fabricante em kW, fator de potência 1,00; unidade central: fator de demanda 1,00 |
| **g**   | Motores e máquinas de solda a motor                   | Tabela 14                                                      | potência de placa em CV/HP convertida pela **Tabela 19** (trifásico) ou **18** (monofásico), em kVA para a demanda e em kW para a carga instalada |
| **h**   | Equipamentos especiais                                | Tabela 15: maior 1,00, demais **0,60**                         | conforme placa                                                                              |
| **i**   | Bombas e hidromassagem                                | Tabela 16: 1 → 1,00; 2 → 0,56; 3 → 0,47; acima de 3 → 0,39     | 1,00                                                                                        |

> **Fonte:** DIS-NOR-030 REV 07, itens 6.27.1 a 6.27.9, p. 47 a 50

O sistema aceita entradas para **todas as nove parcelas** presentes na edificação, não apenas iluminação, TUG, motores e equipamentos especiais.

**A tecnologia da lâmpada é entrada obrigatória** quando a ocupação não é residencial: ela define o fator de potência da parcela `a`, e a diferença entre 0,95 e 0,80 é material no resultado.

**Motores acima de 5 CV e equipamentos especiais** (raios-X, solda a transformador, fornos de indução, eletrólise) geram alerta de validação em tempo real: o sistema solicita o dado adicional necessário em vez de expor um campo para cada caso no formulário principal.

#### Regras Específicas para Motores (Parcela g): Tabela 14

| Regra                              | Descrição                                                                                                                          |
| :--------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------- |
| **Motor maior → fator 1,00**       | O motor de maior potência entra com fator de demanda 1,00                                                                          |
| **Demais motores → fator 0,50**    | Todos os outros entram com 0,50                                                                                                    |
| **Motores de potência igual**      | Havendo dois ou mais de mesma potência, apenas **um** conta como o maior; os demais vão para o grupo de 0,50                       |
| **Partida simultânea obrigatória** | Motores que precisam partir simultaneamente por determinação do processo têm as potências **somadas** e contam como um único motor |
| **Conversão de potência**          | CV ou HP de placa convertidos pela **Tabela 19** (trifásico) ou **18** (monofásico), não por cálculo próprio: kVA na demanda, kW na carga instalada |
| **Fora da tabela**                 | Motor acima da última linha, ou tabela de motores não publicada, deixa o grupo em Revisar e bloqueia o cálculo                  |

---

### 5. Recarga de Veículos Elétricos (para Calcular Dve)

| Parâmetro                              | Motivo                                                         | Fonte                                |
| :------------------------------------- | :------------------------------------------------------------- | :----------------------------------- |
| **Quantidade de pontos de recarga**    | Determina o fator de demanda do agrupamento                    | DIS-NOR-053, item 6.26.1, Quadro 33  |
| **Potência por ponto (kW)**            | Deve ser a potência da placa do fabricante da estação          | DIS-NOR-030, item 6.26.4.1           |
| **Tipo de posto**                      | Individualizado por unidade ou coletivo                        | DIS-NOR-030, item 6.27.10            |
| **Estação incorporada ao veículo?**    | Única hipótese em que vale o valor padrão                      | DIS-NOR-030, item 6.26.4.1, nota     |
| **Sistema de gerenciamento de carga?** | Altera a demanda de corte usada no dimensionamento da proteção | DIS-NOR-053, itens 6.26.3 e 6.26.3.1 |

> **Valor padrão de 3,3 kW:** **DIS-NOR-030, item 6.26.4.1.** Aplica-se **exclusivamente** à estação de recarga incorporada ao veículo cuja potência não seja informada. Não é valor padrão para estação fixa sem potência declarada.

**Tabela de fator de demanda aplicável.** As duas normas trazem tabelas diferentes, e a 053 resolve a escolha no Anexo I, item 13: independentemente da potência da estação e de ela estar ou não na medição individual, o `Dve` do quadro geral e do transformador usa o fator do item 6.26 da 053.

| Objeto do cálculo                                                         | Tabela                     |
| :------------------------------------------------------------------------ | :------------------------- |
| `Dve` do agrupamento: quadro geral, transformador, demanda da edificação  | **Quadro 33, DIS-NOR-053** |
| Demanda individual de uma UC pelo método da carga instalada (parcela `j`) | **Tabela 13, DIS-NOR-030** |

> **Parcela `j`.** A DIS-NOR-030 define a fórmula com nove parcelas (`a` a `i`) e, no item 6.27.10, uma décima parcela `j` para estação de recarga, que não entra no somatório. Na 053 a recarga é termo próprio (`Dve`), e o motor trata `j` fora da soma das nove. Somar as duas conta a recarga duas vezes.

---

### 6. Documentos para Envio

Checklist obrigatório que bloqueia o envio enquanto incompleto, conforme o item 6.27.7.1 da DIS-NOR-053.

| Documento                                                           | Formato              |
| :------------------------------------------------------------------ | :------------------- |
| Documento de responsabilidade técnica (ART/TRT/RRT)                 | Upload, PDF          |
| Diagrama unifilar                                                   | Upload, PDF          |
| Planta de situação                                                  | Upload               |
| Planta da entrada de serviço                                        | Upload               |
| Termo de responsabilidade pelo aterramento (demanda acima de 1 MVA) | Upload, condicional  |

---

## Saídas

### Resultados do Cálculo

O cálculo é exibido passo a passo, com a fórmula aplicada e a referência normativa de cada linha. **Todas as demandas em kVA.**

| Saída                        | Definição                                                           | Fonte                                        |
| :--------------------------- | :------------------------------------------------------------------ | :------------------------------------------- |
| **Drf**                      | Demanda residencial após fator de coincidência e fator de segurança | DIS-NOR-053, Anexo I                         |
| **Ds**                       | Demanda das áreas comuns e serviços do condomínio                   | DIS-NOR-030, item 6.27                       |
| **Dc**                       | Demanda das cargas comerciais, quando aplicável                     | DIS-NOR-030, item 6.27                       |
| **Dve**                      | Demanda dos carregadores de veículos elétricos, quando aplicável    | DIS-NOR-053, item 6.26.1                     |
| **Ded calculada**            | Soma direta dos componentes                                         | DIS-NOR-053, Anexo I, p. 106                 |
| **Ded mínima**               | Valor mínimo normativo por tensão de fornecimento                   | DIS-NOR-053, Anexo I, item 8                 |
| **Ded final**                | O maior entre calculada e mínima; o valor que prevalece             | DIS-NOR-053, Anexo I, item 8                 |
| **Categoria de agrupamento** | Padrão de entrada, proteção geral e seção do ramal                  | Tabela 1 (220/127 V) ou Tabela 2 (380/220 V) |

### Validações Normativas

Verificações executadas pelo motor e reportadas junto com o resultado:

| Validação                           | Regra                                                                                                                                   | Fonte                      |
| :---------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------- | :------------------------- |
| Mínimo por tensão                   | `Ded final` nunca abaixo do mínimo da tensão declarada                                                                                  | 053, Anexo I, item 8       |
| Limite do transformador             | Com recarga na medição de serviço ou em medição adicional exclusiva, `Ds + Dve` não pode passar de **50% da potência do transformador** | 053, item 6.26.2           |
| Estudo de rede                      | Potência da estação somada às demais cargas da unidade acima de **20 kW** exige estudo da rede de distribuição                          | 030, item 6.26.4.2         |
| Justificativa do fator de segurança | `Fr` acima do recomendado no Quadro 37 exige justificativa anexada                                                                      | 053, Anexo I, item 5       |
| Faixa de porte                      | Até 50 kVA admite projeto simplificado; acima disso, projeto completo                                                                   | 053, itens 6.27.1 e 6.27.3 |

### Documentos Gerados

| Documento                     | Descrição                                                                                                                                                                            |
| :---------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Memorial descritivo (PDF)** | Gerado no formato exigido pelo item 6.27.7.1: identificação do projeto, unidades consumidoras, memória de cálculo, demanda prevista, potência total instalada e responsável técnico  |
| **Planilha de UCs (.xlsx)**   | Exportação dos grupos com os fatores aplicados pelo sistema                                                                                                                          |

### Rastreabilidade: Registro por Cálculo

A DIS-NOR-053 teve sete revisões em menos de quatro anos, e a DIS-NOR-030 revisa em ritmo próprio. Dois cálculos idênticos feitos sob revisões diferentes podem produzir resultados diferentes. Cada execução do motor gera um registro persistido.

Nomes em inglês, conforme a convenção de código do projeto ([`../../app/back/README.md`](../../app/back/README.md)); o texto de tela permanece em português.

| Campo                                             | Descrição                                                                              |
| :------------------------------------------------ | :------------------------------------------------------------------------------------- |
| `calculationId`                                   | Identificador único do cálculo                                                         |
| `calculatedAt`                                    | Timestamp da execução                                                                  |
| `mainStandard` / `mainStandardRevision`           | Ex.: DIS-NOR-053, REV 06                                                               |
| `secondaryStandard` / `secondaryStandardRevision` | Ex.: DIS-NOR-030, REV 07                                                               |
| `buildingType`                                    | Tipo declarado pelo projetista                                                         |
| `supplyVoltage`                                   | Tensão de fornecimento informada                                                       |
| `inputSnapshot`                                   | Cópia dos valores inseridos no momento do cálculo                                      |
| `appliedRules`                                    | Itens da norma usados em cada etapa                                                    |
| `appliedTables`                                   | Tabelas usadas, com a revisão de cada uma                                              |
| `residentialDemand`                               | `Dr`, antes do fator de segurança                                                      |
| `coincidenceFactor`                               | `Fc` aplicado e o nº de unidades que o determinou                                      |
| `safetyFactor`                                    | `Fr` aplicado, a faixa que o determinou e a justificativa, quando acima do recomendado |
| `residentialDemandFinal`                          | `Drf`                                                                                  |
| `serviceDemand`                                   | `Ds`                                                                                   |
| `commercialDemand`                                | `Dc`                                                                                   |
| `evChargingDemand`                                | `Dve`                                                                                  |
| `calculatedTotalDemand`                           | `Ded` calculada                                                                        |
| `minimumTotalDemand`                              | Mínimo normativo por tensão                                                            |
| `finalTotalDemand`                                | `Ded` final                                                                            |
| `minimumApplied`                                  | Booleano: indica se o mínimo normativo sobrepôs o cálculo                              |
| `validationWarnings`                              | Validações normativas disparadas                                                       |

### Saídas do Fluxo de Acompanhamento

| Saída                          | Visível para          | Descrição                                                                                         |
| :----------------------------- | :-------------------- | :------------------------------------------------------------------------------------------------ |
| Status do projeto              | Projetista            | Rascunho, Aguardando Envio, Em Análise, Reprovado, Aprovado                                       |
| Nº de UCs                      | Projetista e analista | Porte do projeto na listagem                                                                      |
| Demanda na listagem (kVA)      | Projetista e analista | Resultado final visível sem abrir o projeto                                                       |
| Alertas de pré-validação       | Analista              | Inconsistências detectadas antes da análise manual                                                |
| **Apontamentos de reprovação** | Projetista            | Vinculados à etapa exata do cálculo; o projetista corrige o ponto apontado sem refazer o projeto  |

---

## Critérios Adotados na Implementação

Pontos em que as normas são omissas e o motor da US04 adotou um critério. Cada um aparece na memória de cálculo, para permitir contestação por quem confere.

| # | Critério | Justificativa |
| :-- | :--- | :--- |
| 1 | A demanda considerada é o teto da faixa das Tabelas 1 e 2 (Anexo II, p. 123) em que a calculada se enquadra; é o "mínimo por tensão". Acima da última faixa (300 kVA), o cálculo sai sem entrada de serviço e com alerta | Mesmo procedimento dos Exemplos 1 e 2: 32,37 kVA passa a 46 kVA, 196,73 kVA passa a 229 kVA |
| 2 | Corrente projetada sobre a demanda calculada: `kVA × 1000 / (√3 × V linha)` no trifásico e `/ V fase` no monofásico. As Tabelas 1 e 2 são de entrada trifásica: a ligação monofásica recebe alerta para conferir a entrada pela DIS-NOR-030, item 6.28 | As normas não trazem fórmula; sobre o teto da faixa, a corrente ultrapassaria o disjuntor da própria faixa |
| 3 | Os fatores de cada parcela valem sobre o grupo inteiro: itens × quantidade do grupo | Um grupo de 8 lojas iguais tem 8 vezes os aparelhos de uma |
| 4 | Na parcela `a`, todo item informa se é iluminação (e com quais lâmpadas) ou tomadas de uso geral; sem isso o grupo fica com "Falta Dado" | A Tabela 22 separa as duas cargas e o fator de potência vem da lâmpada: supor tomada subdimensionaria a iluminação |
| 5 | Área comum usa a linha "Administração de edifícios de uso coletivo" da Tabela 22 (1,00 iluminação, 0,50 tomadas); carga comercial usa "Bancos, lojas e semelhantes" (1,00) | O Exemplo 1 usa a primeira; o Exemplo 2 usa "Auditórios" (1,00) para a mesma área comum. O resultado final do Exemplo 2 não muda |
| 6 | Motor com potência ausente da Tabela 18/19 entra pela linha seguinte, e a memória indica qual | Nunca subdimensiona |
| 7 | Bombas declaradas em CV ou HP obtêm o kVA e a carga instalada da tabela de motores; em kW, fator de potência 1,00 e a carga declarada | O item 6.27.9 dá fator de potência 1,00; a potência de placa costuma vir em CV |
| 8 | Recarga: kW = kVA (fator de potência 1,00) | O Quadro 33 se aplica à potência das estações |
| 9 | O limite de 50 % do transformador (053, 6.26.2) não é verificado | O projeto não informa a potência do transformador |
| 10 | O estudo de rede (030, 6.26.4.2) é verificado sobre a potência total de recarga | Sem o dado de carga por unidade, é a leitura conservadora |
| 11 | Cada parcela é arredondada em duas casas antes da soma | A soma exibida fecha com os números mostrados |
| 12 | Motor declarado em kW é lido na linha da potência convertida em CV, e a carga instalada é a absorvida dessa linha | kW e kVA saem da mesma linha da Tabela 18/19 |
| 13 | Condicionador em BTU/h fora da Tabela 11 entra pela linha seguinte, e a memória indica qual; acima de 60.000 BTU/h, o grupo fica em Revisar. BTU/h só vale para a parcela `f` | O Exemplo 3 lê 14.000 BTU/h na linha de 15.000 |
| 14 | O mínimo de tomadas da Tabela 5 (030, 6.26.1.1) é lido pela área útil do grupo, não pela área construída | O grupo só informa a área útil, que é a do Quadro 35; a mensagem diz "área útil" |
| 15 | Acima de 250 m², ou sem a Tabela 5 nas revisões do projeto, o mínimo de tomadas não é conferido e não gera pendência; o de iluminação continua | Acima de 250 m² a norma manda declarar as tomadas e a tabela não tem linha. Um protocolo fixado antes da vigência da Tabela 5 não a recebe e não teria como resolver a pendência. No banco já semeado, o seed a põe em vigor desde a primeira verificação, e os protocolos existentes a recebem |

## Divergências entre as Normas e Critério Adotado

| Divergência                                                               | Regra aplicada                                                                       | Efeito                                                                                                                                                                    |
| :------------------------------------------------------------------------ | :----------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Fator de demanda de recarga: Quadro 33 da 053 contra Tabela 13 da 030     | Quadro 33 para o agrupamento, Tabela 13 para a unidade individual (Anexo I, item 13) | Nenhum: as tabelas medem objetos diferentes                                                                                                                               |
| Fator de potência de tomadas: 1,00 na 030 contra 0,80 no Exemplo 1 da 053 | Vale a 030, que o Anexo I, item 7.2, manda usar                                      | O motor não reproduz a parcela `a` do Exemplo 1 na casa dos centavos: 4,50 contra 4,69 kVA. O resultado final daquele exemplo não muda, porque o mínimo por tensão prevalece |
| Parcela `j` definida fora do somatório das nove, na 030                   | Tratada como `Dve`, fora da soma                                                     | Nenhum, desde que não seja somada duas vezes                                                                                                                              |

Detalhamento e evidência em [`fontes-normativas.md`](fontes-normativas.md).

---

## Vigência das Revisões no Protocolo

Antes do primeiro envio, o cálculo usa as tabelas publicadas. O snapshot grava em `normativeTableIds` o ID de cada tabela consultada. Se uma delas for substituída, o cálculo fica desatualizado e `changedTables` lista as tabelas que mudaram. Publicar uma tabela que o cálculo não usou não muda nada. Vale para rascunho, reprovado e aguardando envio; o envio recalcula o projeto aguardando envio cujo cálculo ficou desatualizado.

Depois do primeiro envio, as revisões ficam fixadas pela versão 1 do protocolo (`ProjectVersion`), e não por `Project.submittedAt`, que muda a cada reenvio:

- tabela que o cálculo da versão 1 usou: a mesma revisão, pelo ID gravado, inclusive `SUPERSEDED`;
- tabela usada pela primeira vez num reenvio: a revisão vigente na data da versão 1, com `verifiedAt <= data < supersededAt`. A revisão atual não tem fim de vigência.

Projeto enviado antes de existirem as versões não tem versão 1. Nele, a data de fixação é `submittedAt`, que acompanha o último reenvio, no cálculo (`revisionsFixedAt`), no memorial e no detalhe (`standardsFixedAt`). A regra é permanente para esse legado e vale para os três juntos, para que a data mostrada seja a que fixou as revisões.

Fixar pelo ID cobre a publicação que cai entre o cálculo e o envio. `revisionsFixedAt`, no retorno do cálculo, traz a data da versão 1. O memorial em PDF mostra essa data, e na tela ela aparece em "Ver Detalhes" do cabeçalho do projeto ("Revisões fixadas no primeiro envio, em dd/mm/aaaa") e na norma, como "fixada em dd/mm/aaaa". Mudança nos dados do projeto continua exigindo recálculo.

No detalhe do projeto (`GET /projects/{id}`), `standards` traz as normas aplicáveis vigentes antes do primeiro envio. Depois dele, traz o par de normas e revisões gravado no cálculo da versão 1, e `standardsFixedAt`, a data dessa versão. `standardsFixedAt` é nulo antes do primeiro envio. Enquanto a versão 1 não está gravada, `standards` segue com as normas vigentes e `standardsFixedAt` usa `submittedAt`; no legado sem versão 1, isso vale sempre. A consulta lê só a data e o par de normas, sem carregar o cálculo nem o snapshot.

O memorial em PDF usa o mesmo par (`ProjectDemandContexts.fixedStandards`) no título, no carimbo "Norma aplicada", nos metadados e em "Normas Aplicadas". O cálculo de um reenvio continua gravando a revisão vigente em `mainStandardRevision`, mas o memorial da versão 2 em diante imprime a revisão fixada na versão 1. Antes da versão 1 estar gravada, o PDF usa o par gravado no cálculo. A tabela "Tabelas normativas consultadas" mostra a revisão que o cálculo gravou para cada tabela, lida da norma no momento do cálculo.

Na subida, `NormativeTableValidityMigration` preenche o `supersededAt` das revisões antigas com a próxima publicação do mesmo código. A operação é idempotente. Sem publicação posterior conhecida, o fim fica em branco e a revisão substituída não é escolhida. Cálculo antigo sem `normativeTableIds` é comparado pelas referências gravadas e pela data de publicação das tabelas atuais.

A revisão da norma inteira (pendência 34) continua fora deste escopo.

## Tabela Bibliográfica

| #   | Documento                                                                 | Emissor                                          | Revisão / Data      | Trecho relevante                                                                                                                             |
| :-- | :------------------------------------------------------------------------ | :----------------------------------------------- | :------------------ | :------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | DIS-NOR-053: Edificações com Múltiplas Unidades Consumidoras até 34,5 kV  | Neoenergia (Coelba, Pernambuco, Cosern, Elektro) | REV 06, 09/09/2025  | Metodologia e exemplos: Anexo I, p. 106 a 133. Tipos de edificação: 6.22 a 6.25. Recarga veicular: 6.26. Projeto elétrico e documentação: 6.27 |
| 2   | DIS-NOR-030: Tensão Secundária a Edificações Individuais                  | Neoenergia Pernambuco                            | REV 07, 17/04/2026  | Carga instalada: item 6.27, p. 47 a 50. Recarga veicular: 6.26.4. Tabelas de fator de demanda: 6, 7, 8, 9, 11 a 16, 18 e 22                  |
| 3   | Processo de submissão de projetos                                         | Neoenergia Pernambuco                            | Vigente             | Documentos exigidos, prazo de análise e validade da aprovação; ver [`../negocio/processo-submissao.md`](../negocio/processo-submissao.md)     |
| 4   | REN nº 1.000/2021, arts. 554 e 555                                        | ANEEL                                            | 2021                | Recarga de veículos de terceiros e vedação de injeção na rede. Referenciada na **DIS-NOR-030**, itens 6.26.4.3 e 6.26.4.4                    |
