# Index of the `docs/` Folder

Project documentation organized by topic. Overview of the product and the team: [root README](../README.md).

## Structure

```
docs/
├── ciclo-projeto-eletrico.html   visual support document for the meeting with the client
├── negocio/      the challenge, the root cause, the market and the client's current process
├── produto/      what will be built: objectives, ideation and open questions
├── tecnico/      standard, calculation methodology, engine and OOP design
└── uso-de-ia/    AI usage log, for the class 14 report
```

## Documents

| Topic      | File | Content |
| :--------- | :------ | :------- |
| Meeting    | [ciclo-projeto-eletrico.html](ciclo-projeto-eletrico.html) | Visual support for the meeting with Neoenergia: project cycle step by step and open questions. Open in the browser |
| Process    | [processo.md](processo.md) | Three phases of the project and phase → document traceability |
| Business   | [negocio/premissas-desafio.md](negocio/premissas-desafio.md) | Company, problem, impact, affected stakeholders and proposed solution |
| Business   | [negocio/analise-causa-raiz.md](negocio/analise-causa-raiz.md) | 5 Whys and Ishikawa Diagram |
| Business   | [negocio/processo-submissao.md](negocio/processo-submissao.md) | Current flow of project submission, review and return at Neoenergia |
| Business   | [negocio/benchmarking.md](negocio/benchmarking.md) | Utilities and market tools, compared on 9 criteria |
| Product    | [produto/objetivos-projeto.md](produto/objetivos-projeto.md) | MVP objectives |
| Business   | [negocio/mapa-stakeholders.md](negocio/mapa-stakeholders.md) | Actors by proximity to the problem and position inside or outside Neoenergia |
| Product    | [produto/ideacao.md](produto/ideacao.md) | Record of Ideation Part 1: brainstorming, risks and final proposal |
| Product    | [produto/questoes-em-aberto.md](produto/questoes-em-aberto.md) | Single record of the product questions |
| Product    | [produto/dados-de-demonstracao.md](produto/dados-de-demonstracao.md) | Logins and projects of the demo seed, with what each one shows and how to reset |
| Product    | [produto/user-stories.md](produto/user-stories.md) | 20 user stories in BDD, with confirmation criteria and scenarios |
| Technical  | [tecnico/README.md](tecnico/README.md) | Calculation engine and OOP requirements |
| Technical  | [tecnico/fontes-normativas.md](tecnico/fontes-normativas.md) | DIS-NOR-053, calculation methodology, revisions and submission process |
| Product    | [produto/matriz-esforco-impacto.md](produto/matriz-esforco-impacto.md) | Story prioritization and MVP build order |
| Product    | [produto/plano-entrega-03.md](produto/plano-entrega-03.md) | Delivery 03 plan: sprints, stories and issues |
| Product    | [produto/plano-entrega-04.md](produto/plano-entrega-04.md) | Plan for Delivery 04 and Status Report 2: sprints, stories and issues |
| Technical  | [tecnico/engine-calculo.md](tecnico/engine-calculo.md) | Inputs, outputs, validations and traceability of the calculation engine |
| Technical  | [tecnico/design-system-front.md](tecnico/design-system-front.md) | Front-end design system inspired by Neoenergia's visual identity |
| Technical  | [tecnico/convencoes-back.md](tecnico/convencoes-back.md) | Code standards, architecture and recipes for the back-end (Java and Spring Boot) |
| Technical  | [tecnico/convencoes-front.md](tecnico/convencoes-front.md) | Code standards, architecture and recipes for the front-end (React and TypeScript) |
| Schedule   | [cronograma-projetos3.md](cronograma-projetos3.md) | Classes and deliverables of Projetos 3 (Projects 3) |
| Schedule   | [cronograma-poo.md](cronograma-poo.md) | Graded OOP deliveries |
| Management | [pendencias.md](pendencias.md) | Operational backlog: fixes to boards, sites and configuration |
| Management | [uso-de-ia/](uso-de-ia/) | AI usage log, case by case |

## Where Each Thing Lives

Each subject is maintained in a single place:

| Subject | Single place |
| :------ | :---------- |
| Product questions and their state | [produto/questoes-em-aberto.md](produto/questoes-em-aberto.md) |
| User stories | [produto/user-stories.md](produto/user-stories.md) |
| Operational pending items | [pendencias.md](pendencias.md) |
| Standard, methodology and revisions | [tecnico/fontes-normativas.md](tecnico/fontes-normativas.md) |
| Front-end design system | [tecnico/design-system-front.md](tecnico/design-system-front.md) |
| Client's submission process | [negocio/processo-submissao.md](negocio/processo-submissao.md) |
| Classes, dates and deliverables | [cronograma-projetos3.md](cronograma-projetos3.md) and [cronograma-poo.md](cronograma-poo.md) |
| AI use cases | [uso-de-ia/](uso-de-ia/) |

The `.md` files are the source of the facts. The `.html` is derived and serves to run the meeting. In a conflict, the markdown prevails. A change to one of them is replicated in the other in the same batch.
