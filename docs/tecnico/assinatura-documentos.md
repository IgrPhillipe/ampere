# Assinatura e Verificação dos Documentos Oficiais

O AMPERE emite dois documentos oficiais: o memorial de cálculo em PDF (no envio e na aprovação com ressalvas) e a planilha de cálculo em XLSX. Cada arquivo emitido entra no registro `issued_document`, e a página interna `/verificar-autenticidade`, restrita a analistas e administradores, confere o arquivo ou o código impresso nele.

Os PDFs enviados pelo projetista (ART, diagrama, planta) e os CSVs de lista e fila não são documentos oficiais e ficam fora.

## Registro

`IssuedDocument` guarda, para cada arquivo entregue:

| Campo | Conteúdo |
| :--- | :--- |
| `type` | `SUBMISSION_MEMORIAL`, `APPROVAL_MEMORIAL` ou `CALCULATION_SPREADSHEET` |
| `project`, `version` | Projeto e versão. A planilha de um cálculo ainda não enviado fica sem versão |
| `sha256` | SHA-256 dos bytes exatos servidos; único |
| `verificationCode` | `XXXX-XXXX-XXXX-XXXX`, impresso no documento; único |
| `issuedAt`, `issuedBy` | Data da emissão e quem emitiu: o projetista no envio, o analista na aprovação, quem baixou a planilha |
| `signerCertificateSha256` | SHA-256 do certificado que assinou o PDF; nulo na planilha |

- O registro é imutável: o `ProjectVersionGuard` recusa `UPDATE` e `DELETE` na tabela, como nas de versão. As linhas saem com o projeto (`ON DELETE CASCADE`), o que só acontece com rascunho excluído ou no reset do seed.
- Os memoriais emitidos antes do registro continuam verificáveis: sem linha em `issued_document`, a verificação procura o hash e o código em `project_version` e `approval_memorial`. O schema segue com `ddl-auto=update`, sem migração.
- O índice de `project_id` se chama `idx_issued_document_project`. O `ddl-auto=update` cria um índice que falta pelo nome e nunca apaga nem renomeia: num banco criado antes do nome, os índices de nome gerado (`project_id` e `signer_certificate_sha256`) continuam lá, sem efeito no resultado, e podem ser apagados à mão.

## Memorial em PDF

1. Renderiza sem código e tira o código do SHA-256 dessa renderização.
2. Renderiza de novo com o código no rodapé e o QR code.
3. Assina o resultado e grava o SHA-256 do PDF assinado, em `ProjectVersion` (ou `ApprovalMemorial`) e no registro.

- **Assinatura.** PAdES baseline B (`/SubFilter /ETSI.CAdES.detached`), invisível, com o atributo `signing-certificate-v2` e a data em `/M`. O CMS é gerado pelo BouncyCastle sobre o `PdfStamper` do OpenPDF (`PdfSigner`).
- **Certificado.** O certificado do AMPERE é autoassinado, sem cadeia de uma AC da ICP-Brasil. O Adobe Reader mostra o documento como assinado por "AMPERE" e íntegro, mas com a identidade "desconhecida" até alguém confiar no certificado. A garantia de origem vem da verificação no portal, feita pela Neoenergia, não do leitor de PDF.
- **Rodapé.** Protocolo, versão, data, código de verificação e um QR code com `<FRONT_URL>/verificar-autenticidade?codigo=<código>`. O QR também é um link clicável no PDF. Quem abre sem sessão passa pelo login e volta à página com o código preenchido: o `?redirect=` do login e da troca de senha só aceita um caminho interno (começa com `/`, sem `//` nem `/\`), com a query preservada. O projetista que abre o link volta ao painel com o aviso de que a verificação é feita pela Neoenergia.

## Planilha XLSX

Cada download gera uma cópia nova, com código aleatório e linha própria no registro. Para o registro não crescer sem limite a partir de um `GET`, cada usuário baixa até 10 planilhas por minuto; acima disso a API responde `429` com `Retry-After` e não registra nada. A aba "Autenticidade" traz protocolo, versão, data e autor da emissão, código e link de verificação; o rodapé de impressão de todas as abas repete protocolo, versão e código. Antes do envio, a aba mostra "Cálculo ainda não enviado" na versão, e o rodapé omite a versão.

A planilha não tem assinatura criptográfica: a garantia é o hash registrado. Salvar de novo no Excel muda os bytes, e a verificação pelo arquivo falha.

## Verificação

`GET /api/memorial-verifications/{code}` e `POST /api/memorial-verifications` (multipart, campo `file`) exigem o papel `reviewer` ou `admin`: sem token respondem 401, e o projetista recebe 403. O `POST` aceita 20 envios por minuto por usuário autenticado; acima disso responde `429` com `Retry-After`.

| Entrada | Confere |
| :--- | :--- |
| Código | Existe no registro (ou numa versão antiga). Confirma o documento, não o arquivo em mãos |
| XLSX | O SHA-256 está no registro |
| PDF | O SHA-256 está no registro **e** a assinatura está íntegra, cobre o arquivo inteiro e foi feita com um certificado confiável. Memorial antigo, sem assinatura e sem linha no registro, passa só pelo hash de `project_version` ou `approval_memorial` |

A resposta traz o código do documento registrado e, para quem pode abrir o projeto (o administrador ou o analista atribuído, por `ProjectService.canOpen`), o projeto: id (em texto), nome, projetista, município e situação. O service repete a regra de papel do `SecurityConfig` (`requireReviewer`). Na verificação por código, a tela diz que o código está registrado e que só o arquivo atesta que nada mudou. O resultado toma o lugar do formulário: o PDF original na área principal, lido de `/versions/{number}/memorial` ou `/approval-memorial`, com o PDF enviado ao lado quando há um; na lateral, o resultado, o registro e o projeto com o link para ele. "Nova Verificação" volta ao formulário. A planilha original não é guardada, só o hash, então não há original para exibir.

A assinatura é lida dos bytes crus: o arquivo tem um único `/ByteRange`, que precisa começar em 0, terminar no fim do arquivo e deixar de fora exatamente a string `/Contents`. Um segundo `/ByteRange` responde `INVALID` antes de qualquer conferência criptográfica, porque o memorial tem uma assinatura só. Nenhum parser de PDF roda e nenhum stream é descomprimido. O custo de um arquivo hostil (uma bomba de compressão ou milhares de cópias do dicionário de assinatura, por exemplo) fica em uma leitura linear dos bytes e no máximo uma conferência de CMS. Uma assinatura guardada dentro de um stream comprimido aparece como ausente.

O campo `signature` da resposta, só no PDF enviado:

| Valor | Quando |
| :--- | :--- |
| `VALID` | Íntegra e feita com um certificado confiável: o atual ou um aposentado listado em `SIGNING_TRUSTED_FINGERPRINTS` |
| `INVALID` | Bytes alterados depois da assinatura, atualização incremental acrescentada, mais de um `/ByteRange` ou assinatura ilegível |
| `UNTRUSTED` | Íntegra, mas feita com um certificado fora da configuração, mesmo que uma linha do registro aponte para ele |
| `ABSENT` | Sem assinatura |

A confiança vem só da configuração, nunca do banco: uma linha forjada em `issued_document` não torna um certificado confiável. O PDF que tem linha no registro sempre exige `VALID`; `ABSENT` só é aceito pelo caminho antigo, quando o hash está em `project_version` ou `approval_memorial` sem linha no registro.

A resposta traz também `documentType` e `issuedAt`. Sem correspondência, `verified` é falso e só `signature` vem preenchido.

## Chave e Configuração

| Variável | Conteúdo |
| :--- | :--- |
| `SIGNING_KEYSTORE` | PKCS12 com a chave e o certificado do AMPERE, em base64. Obrigatória no profile `prod` |
| `SIGNING_KEYSTORE_PASSWORD` | Senha do PKCS12 |
| `SIGNING_TRUSTED_FINGERPRINTS` | SHA-256 dos certificados aposentados, separados por vírgula. Opcional; o certificado atual é sempre confiável |
| `FRONT_URL` | Origem do front, base do link e do QR code. Obrigatória no profile `prod`, em `https` e fora de `localhost`: o link fica para sempre dentro do PDF assinado |

Ao subir, a API assina um texto de teste com a chave do `SIGNING_KEYSTORE`, confere a assinatura com o certificado e confere a validade dele. Chave que não corresponde ao certificado, certificado vencido ou ainda não válido impedem a subida no profile `prod`; fora dele, a API registra um aviso no log e sobe.

Fora de `prod`, sem `FRONT_URL`, os links apontam para `http://localhost:5173`; sem `SIGNING_KEYSTORE`, a API gera um certificado efêmero (`CN=AMPERE (desenvolvimento)`) a cada subida e registra um aviso no log. Os testes usam esse caminho. Nenhuma chave real fica no repositório.

Gerar o PKCS12 de produção (validade de 5 anos):

```bash
openssl req -x509 -newkey rsa:3072 -sha256 -days 1825 -nodes -keyout ampere.key -out ampere.crt -subj "/CN=AMPERE/O=AMPERE/C=BR" -addext "keyUsage=critical,digitalSignature,nonRepudiation"
```

```bash
openssl pkcs12 -export -inkey ampere.key -in ampere.crt -name ampere -out ampere.p12
```

```bash
base64 -i ampere.p12 | tr -d '\n'
```

O resultado do último comando vai em `SIGNING_KEYSTORE`. Guarde `ampere.p12` e a senha fora do repositório e apague `ampere.key`.

Trocar a chave exige listar o certificado antigo em `SIGNING_TRUSTED_FINGERPRINTS`, ou os memoriais que ele assinou deixam de conferir. O SHA-256 sai de:

```bash
openssl x509 -in ampere.crt -noout -fingerprint -sha256
```
