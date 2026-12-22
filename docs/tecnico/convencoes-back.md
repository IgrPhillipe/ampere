# Back-end Conventions

Code standards, architecture and recipes for `app/back`. The single document for this stack. The repository's general naming table is in [`CONTRIBUTING.md`](../../CONTRIBUTING.md); this document covers what is specific to Java and Spring Boot.

**Stack:** Java 21, Spring Boot 4.1, Spring Data JPA, PostgreSQL 16, Maven, springdoc, Spotless

---

## Naming

| What | Convention | Example |
| :--- | :--- | :--- |
| Classes, interfaces and enums | PascalCase | `ExampleService` |
| Methods and variables | camelCase | `findById`, `pageSize` |
| Constants | UPPER_SNAKE_CASE | `NOT_FOUND_MESSAGE` |
| Packages | lowercase, no separator | `br.com.ampere.controller` |
| Files | name of the public class | `ExampleService.java` |
| Tables and columns | snake_case | `example`, `page_size` |

`snake_case` **is not used in Java code**. The old rule came from the previous semester's project, written in Python.

The exception is the database, at no cost: Hibernate converts `pageSize` into `page_size` through the default naming strategy. **Do not annotate `@Column(name = "...")` just to repeat that conversion.**

Identifiers and comments in **English**; messages shown to the user in **Portuguese**.

Two Portuguese words correspond to the same English noun and are easily confused:

| Class | Meaning | Where the standard defines it |
| :--- | :--- | :--- |
| `Standard` (entity) | **standard** ("norma") (DIS-NOR-053, DIS-NOR-030) | AT02-US02 |
| `EntranceStandard` (enum) | **service entrance standard** ("padrão de entrada") (collective or individual) | DIS-NOR-053, item 6.17 |

---

## Package Structure

```
br.com.ampere/
├── controller/   HTTP: receives, validates input, calls the service, wraps the output
├── service/      business rules and orchestration
├── domain/       persisted entities
├── repository/   database access
├── dto/          API input and output
├── error/        domain exceptions and the translator to HTTP
├── utils/        pure, reusable functions with no project dependencies
└── config/       configuration and bootstrap
```

The first four packages are the ones prescribed by [`app/back/README.md`](../../app/back/README.md). `dto/`, `error/`, `utils/` and `config/` exist out of need, not as additional layers.

## What Each Layer May Import

| Layer | May | May not |
| :--- | :--- | :--- |
| `controller` | `service`, `dto` | `repository`, SQL, business rules |
| `service` | `repository`, `domain`, `error` | anything HTTP |
| `repository` | `domain` | `service`, `controller` |
| `domain` | nothing from the project | all the others |
| `utils` | language libraries | any project package |

Practical rule: **a service that imports something from `org.springframework.web` means code is in the wrong place.** The service throws a domain exception; the `GlobalExceptionHandler` decides the HTTP status.

`utils` is not a layer. Any package may import its functions, as long as they stay pure and independent of the domain, the repositories and Spring. A class in `utils` that depends on the project is in the wrong package.

The reverse also holds: a controller decision beyond the shape of input and output belongs to the service. This is what [`docs/tecnico/README.md`](README.md) calls a thin route.

---

## No Lombok

[`app/back/README.md`](../../app/back/README.md) forbids automatic boilerplate generation. No `@Data`, `@Getter`, `@Builder`.

Alternatives:

- **DTOs are `record`s.** This is not automatic generation in the Lombok sense: it is language syntax, and the constructor, the getters and `equals` come from Java itself.

  ```java
  public record ExampleResponse(String id, String name) { }
  ```

- **Entities are regular classes**, with a handwritten constructor and getters. The no-argument constructor is `protected`: JPA requires one, and no other code should use it.

  ```java
  protected Example() {}

  public Example(String name) {
    this.name = name;
  }
  ```

- **Constructor injection**, never `@Autowired` on a field. It makes the dependency explicit and the field `final`.

---

## API Contract

The contract is defined by the front end; the back end fulfills it:

| What | Where it is defined in the front end |
| :--- | :--- |
| Envelope `{ data, pagination? }` | `src/features/shared/types/index.ts` |
| `ProblemDetail` error format | `src/lib/api-error.ts` |
| `/api` prefix and port 8080 | `vite.config.ts` |

Three points break silently: the `id` goes out as a string; success is wrapped and error is not; the `detail` is screen text in Portuguese.

### REST Routes

The path names the resource, in the plural and in kebab-case; the HTTP method states the action.

- No verb in the path: submitting a project is `POST /projects/{id}/submission`, publishing a table is `POST /normative-tables/{id}/publication`.
- A project resource is nested under it: `/projects/{id}/consumer-unit-groups`, `/projects/{id}/calculations`, `/projects/{id}/documents`.
- A collection that keeps the whole history is plural, and the most recent one is `/latest`: `GET /projects/{id}/calculations/latest`.
- No role in the path: `/users`, `/review-queue/assignment` and `/review-queue/reviewers` are restricted to `admin`, and `/normative-tables` and the rest of `/review-queue` to `reviewer` and `admin`, by `SecurityConfig`, not by an `/admin` prefix.
- List sorting uses `sort=<coluna>` and `direction=ASC|DESC` (`SortDirection`). Each list has the enum of its columns (`ProjectSort`, `ReviewQueueSort`), and ties are broken by `id`.

### Envelope

Every **success** response is wrapped in `ApiResponse<T>`; **an error never is**.

```java
return ApiResponse.of(items, new Pagination(items.size(), 1, items.size()));
```

`pagination` is omitted when null. The field names mirror the front-end type and must be identical.

Two exceptions:

- `204 No Content`, which by definition has no body: `DELETE /projects/{id}` returns empty, not a `200` with null `data`.
- File download, which returns the bytes with `Content-Disposition`: memorial, documents and spreadsheet exports. An error on these routes is still a `ProblemDetail`.

### `id` Goes Out as a String

The front-end schema declares `id: z.string()` and rejects a number. The entity uses `Long`; **the response DTO converts**.

### Errors as `ProblemDetail`

The `GlobalExceptionHandler` translates exceptions into RFC 7807 responses. Two domain exceptions cover almost every case:

```java
throw new NotFoundException("Projeto não encontrado.");          // 404
throw new BusinessException("Já existe um projeto com esse nome.", HttpStatus.CONFLICT);
```

The message is **screen text in Portuguese**. The front end discards any message with a Java package name or stack trace and shows a generic text, so technical detail in the message never reaches the user.

### Validation

Annotate the input `record` and use `@Valid` in the controller. The messages become `errors: [{ field, defaultMessage }]` in the response, and the front end builds `"campo: mensagem"` ("field: message") from them.

```java
public record ExampleRequest(
    @NotBlank(message = "O nome é obrigatório.") String name) {}
```

### Shared Query Parameters

Do not repeat conversion and normalization in each controller or service. Shared pieces:

| Piece | Responsibility |
| :--- | :--- |
| `PageQuery` | Default values and Bean Validation for `page` and `pageSize` |
| `SearchTerms` | `trim` and escaping of `\`, `%` and `_` before `LIKE` queries |
| `EnumParameterConfig` | Conversion of text into any API enum, ignoring case and `_`: `createdAt` arrives as `CREATED_AT` |
| `messages.properties` | Localized messages for Spring binding failures |

Controllers receive enums directly. This keeps validation at the HTTP boundary and lets OpenAPI publish the accepted values:

```java
public ApiResponse<ProjectListResponse> list(
    @Valid @ParameterObject PageQuery pagination,
    @RequestParam(required = false) ProjectStatus status,
    @RequestParam(required = false) String search) {
  ProjectListing listing =
      service.list(pagination.page(), pagination.pageSize(), status, search);
  // Converts the result and builds the ApiResponse.
}
```

The service receives the already converted enum and uses `SearchTerms.normalize(search)` before calling the repository. An invalid enum value goes out as HTTP 400 with the list of accepted values; a numeric error uses the localized message in `messages.properties`.

**An enum in the request body does not go through this converter.** `EnumParameterConfig` converts the query string; a JSON body is deserialized by Jackson, which does not know this converter. Two pieces cover the body, both in the same `EnumParameterConfig` so they stay together:

- the `JsonMapperBuilderCustomizer` bean turns on `MapperFeature.ACCEPT_CASE_INSENSITIVE_ENUMS`, giving the body the same case tolerance as the query string;
- the `HttpMessageNotReadableException` handler turns a nonexistent value into a 400, naming the field and listing the accepted values. Without it, the request falls into the generic handling and the user sees "Erro interno" (internal error) because of a mistyped building type.

Version: Spring Boot 4 uses **Jackson 3**; the exception is `tools.jackson.databind.exc.InvalidFormatException` and the method is `getPropertyName()`. Examples with `com.fasterxml.jackson` and `getFieldName()` compile, but never match at runtime.

`src/test/resources/application.properties` **replaces** the file in `main/resources`, it does not complement it. Configuration that changes behavior must be in both or become a bean.

---

## Formatting

**Spotless** with `google-java-format` is the only formatter, the equivalent of Biome in the front end. Reason: the previous semester's project had no formatter and the style diverged within the repository itself.

```bash
./mvnw spotless:apply    # formats
./mvnw spotless:check    # fails if anything is off standard
```

Run `spotless:apply` before opening a PR. The 2-space indentation and 100 columns are defined by google-java-format, not by team preference, and cannot be adjusted.

---

## Layers

```
┌─────────────────────────────────┐
│          controller/            │  HTTP: validates input, calls service, wraps output
├─────────────────────────────────┤
│           service/              │  business rules and orchestration
├─────────────────────────────────┤
│          repository/            │  database access (Spring Data)
├─────────────────────────────────┤
│           domain/               │  persisted entities
└─────────────────────────────────┘
      dto/, error/, config/        input and output, error translation, bootstrap
```

**Flow:** controller → service → repository → domain. The layer above calls the one below, never the reverse.

The `projects` slice demonstrates this flow end to end with AMPERE's first real domain.

The import rules between layers are in [What Each Layer May Import](#what-each-layer-may-import).

---

## The Path of a Request

`GET /api/projects`:

1. `context-path=/api` removes the prefix; `ProjectController` is mapped to `/projects`.
2. `list(...)` calls `service.list(...)` with pagination, filter and search.
3. The service queries the project and finding repositories.
4. The controller converts the entities into `ProjectResponse` and wraps the listing in `ApiResponse`.

Step 3 separates the layers: the controller knows nothing about persistence, and the service knows nothing about HTTP details.

---

## Database

**`ddl-auto=update`**: Hibernate creates and alters the tables from the entities. There is no versioned migration.

A deliberate shortcut, recorded in [`pendencias.md`](../pendencias.md). The cost shows up with the normative tables: the [technical `README`](README.md) requires normative parameters to be *"dados versionados e persistidos, não constantes no código"* (versioned and persisted data, not constants in the code), and a standard revision without schema history does not hold up. The planned solution is Flyway.

`open-in-view=false` because the default `true` keeps the Hibernate session open during serialization, which hides lazy loading problems until they become production bugs. With it off, a lazy association is loaded inside the service, with `@EntityGraph` in the repository, as in `findDetailById`.

**A new `NOT NULL` column breaks `ddl-auto=update`.** PostgreSQL rejects `ALTER TABLE ... ADD COLUMN ... NOT NULL` without a default on a populated table; Hibernate logs the failure and starts anyway, with the application running against a schema without the column. The error only appears later, disguised. In that case, delete the development database once:

```bash
docker compose down -v && docker compose up -d
```

`DataSeeder` repopulates everything. The only data lost is seed data; this cost justifies the Flyway of pending item 16.

`DataSeeder` creates the users, the standards and the normative tables, and `DemoScenarioSeeder` creates the demo projects, each only if its protocol is free ([`dados-de-demonstracao.md`](../produto/dados-de-demonstracao.md)). Without Flyway there is no migration to load initial data, and an API that starts with an empty database shows nothing.

---

## Authentication

`POST /api/auth/login` exchanges email and password for a **JWT signed with HS256**, and `GET /api/auth/me` returns the session user. The token goes in the `Authorization: Bearer` header, which the front end already sends.

**Open:** login, registration (`/api/auth/register`) and the documentation (`/api/docs`, `/api/v3/api-docs`). On the two entry routes `SecurityConfig` ignores the token sent: an expired token saved in the browser would reject the request before it reached the route. **Everything else requires a token**, including `/api/projects`.

| Where | What |
| :--- | :--- |
| `security/SecurityConfig` | what is open, what requires a token, JWT encoder and decoder |
| `security/TokenService` | token issuance |
| `security/ProblemDetailAuthenticationHandler` | 401 and 403 in the same `ProblemDetail` as the rest of the API |
| `security/CorsProperties` | origins from another domain, through `CORS_ALLOWED_ORIGINS` |
| `service/AuthService` | checks the credential and rereads the user from the database |

Decisions:

- **The password is BCrypt**, and `AuthUserResponse` has no hash field: the DTO guarantees it does not leak.
- **Unknown email and wrong password get the same response.** Telling them apart would reveal which emails exist in the database.
- **`/auth/me` rereads the user from the database** instead of trusting the token: name and role stored in the token go stale.
- **Every request rereads the account's status and role.** `ActiveAccountConverter` reads only `active` and `role` by primary key: a deactivated account gets 401 with *"Conta desativada. Procure a Neoenergia."* (account deactivated, contact Neoenergia), and a changed role or a nonexistent account voids the token. Without this, the token would be valid until it expired.
- **An inactive account is only disclosed to someone who gets the password right.** Login responds 403 with the deactivated account message; a wrong password still gets the usual 401.

**Role-restricted routes live in `SecurityConfig`.** The token's `role` claim becomes `ROLE_USER`, `ROLE_REVIEWER` or `ROLE_ADMIN`. Without the role, the response is 403 in the same `ProblemDetail` as the rest of the API.

| Role | What it is | Exclusive paths |
| :--- | :--- | :--- |
| `user` | designer | designer dashboard (`/dashboard/designer`); the rest are projects, profile and notifications, open to all roles |
| `reviewer` | analyst | queue of the projects assigned to them (`/review-queue/**`, except `/review-queue/assignment` and `/review-queue/reviewers`), writing the review (opening, decision and findings) of a project assigned to them, normative table revisions (`/normative-tables/**`) and authenticity verification of issued documents (`/memorial-verifications/**`), together with `admin` |
| `admin` | full access | user management (`/users/**`, except `/users/me`, which comes earlier in `SecurityConfig`) and bulk assignment (`/review-queue/assignment`), besides everything `reviewer` does |

`UserRole.canReview()` says who reviews; `SecurityConfig` builds `hasAnyRole` from it. A new review route goes in the same `requestMatchers`.

Normative table revision: `reviewer` and `admin` register and approve, and whoever registered does not approve. Only whoever registered changes the draft; deleting it is up to whoever registered or the `admin`. Approval sends the `version` the person read, and the entity's `@Version` rejects with `409` what changed afterwards. Each table has at most one pending revision: the service checks before saving, and the partial unique index `normative_table_one_draft_per_code` (`code` where `status = 'DRAFT'`) rejects two simultaneous registrations with the same `409`. `ddl-auto` does not create partial indexes; `config/NormativeTableDraftIndex` creates it on every startup. In the seed, `admin@ampere.com` and `conferente@ampere.com` approve what the other registers, and the analysts approve both.

**A new role in the enum requires rewriting the column's `CHECK`.** Hibernate creates `app_user_role_check` with the enum values, and `ddl-auto=update` does not redo it. `config/UserRoleConstraint` rewrites the `CHECK` on every startup, until the Flyway of pending item 16.

### Project Owner

`/projects/**` is not restricted by role in `SecurityConfig`: the rule depends on the project, so it lives in `ProjectService`.

| Role | Reads | Writes |
| :--- | :--- | :--- |
| `user` (designer) | only their own projects | only their own, in draft or rejected (documents also while awaiting submission); deletion only in draft |
| `reviewer` (analyst) | the submitted projects assigned to them | nothing: 403 |
| `admin` | all projects, of any owner and status | those of any owner, with the same status rules as the designer |

- **Another owner's project responds 404**, same as a nonexistent id. A 403 would confirm that the project exists.
- **A draft and another analyst's project respond 404 to the analyst**: they only see what was submitted and assigned to them. A reassigned project leaves the reach of whoever had it.
- **The `admin` only bypasses the owner rule** (`ProjectVisibility.ALL`), never the status rules: a project under review or approved is frozen for everyone, and deletion applies only to drafts.
- **Answering a finding and submitting belong to the owner** (`ProjectService.findOwnedById`): the `admin` gets 403 on another designer's project.
- **The `admin` creates on behalf of a designer.** `ownerId` is required in the `admin`'s `POST /projects` (400 without it) and must be an active designer (422). The designer creates for themselves: their `ownerId` is ignored, as in `PUT`. The owner does not change after creation.
- **No one reviews their own project.** Opening, adding findings to or deciding a project of yours responds 403, even for the `admin`. Bulk assignment rejects the owner with 422, and resubmission does not return it to them (`Project.canBeReviewedBy`).
- **The services repeat the `SecurityConfig` role rule** (`AuthenticatedUser.requireReviewer()`, `requireAdmin()` and `requireDesigner()`), so that a misplaced matcher does not open the route.
- **Changing a role with work in progress responds 409**: a designer with an unapproved project, or an analyst with a review in progress who would lose the review.
- **Listing, search, municipalities and counters filter in the database** (`searchAccessibleProjects`, `findAccessibleMunicipalities`, `countAccessiblePerStatus`), not in memory. Each role's reach is the `ProjectVisibility` (`OWN`, `ASSIGNED`, `ALL`), read from `AuthenticatedUser.projectVisibility()`.
- The rule applies to everything nested under the project: groups, calculation, documents, memorial and submission. The services of these resources go through `ProjectService.findById` (read), `findWritableById`, `draftOrFail` or `editableOrFail` (write; the last accepts draft and rejected), and do not read the project directly from the repository.

**The service does not read the security context.** The controller receives `@AuthenticationPrincipal Jwt` and converts the token into `AuthenticatedUser` (id and role), which the service receives as its last parameter. A token without a valid id or role responds 401.

```java
public ApiResponse<ProjectDetailResponse> detail(
    @PathVariable Long id, @AuthenticationPrincipal Jwt jwt) {
  return ApiResponse.of(ProjectDetailResponse.from(service.findById(id, userOf(jwt))));
}
```

**There is no versioned secret.** `JWT_SECRET` resolves through three paths, in `security/JwtSecret`:

| `JWT_SECRET` | Outside production | With the `prod` profile |
| :--- | :--- | :--- |
| set (≥ 32 characters) | signs with it | signs with it |
| absent or empty | generates a key per run and warns in the log | **does not start** |
| shorter than 32 characters | does not start | does not start |

The generated key allows the repository to start without configuration. Cost: the token does not survive a restart, and the user must log in again. In production, the application does not start instead of signing with a key no one chose.

---

## Docker

| Command | What for |
| :--- | :--- |
| `docker compose up` | starts everything in one command, on any machine, without a JDK installed |
| `docker compose up -d db` + `./mvnw spring-boot:run` | fast editing cycle, with the application run from the IDE |

The `Dockerfile` is multi-stage. The build stage uses the project's own wrapper, so the Maven version is the same as on the development machine, and dependencies resolve in a separate layer. The final image carries only the JRE and the jar.

The second mode exists because Java has no equivalent of uvicorn's `--reload`; rebuilding the image on every change would make the cycle too slow.

---

## Before Following an Internet Tutorial

**This project is Spring Boot 4.1, and almost all published material about Spring Boot is 3.x.** The Initializr no longer offers the 3 line.

Main differences:

| Boot 3 | Boot 4 |
| :--- | :--- |
| `spring-boot-starter-web` | `spring-boot-starter-webmvc` |
| `spring-boot-starter-test` | one test starter per module (`...-webmvc-test`, `...-data-jpa-test`) |
| `springdoc-openapi` 2.x | 3.x |

An example that does not compile: check this table first.

---

## Applicable Standard: Polymorphism, Not Conditionals

A project's standard is not chosen by a chain of `if`s. `BuildingType` is abstract, each subclass overrides `demandRules()`, and `applicableStandards()` derives the pair of standards from the rules the subclass declared:

| Subclass | Demand components it declares | DIS-NOR-053 item |
| :--- | :--- | :--- |
| `ResidentialMultifamily` | `Drf` by usable floor area, `Ds` by installed load | 6.22.1 and 6.22.4 |
| `NonResidential` | `Dc` by installed load | 6.23.1 |
| `Mixed` | `Drf` by usable floor area, `Dc` by installed load | 6.24.1 |

The resulting pair is the same in all three (the two standards in force, as US02 requires) **and yet it is not constant**: it comes from a `flatMap` over lists of size 2, 1 and 2 whose contents differ in every field. Removing one `StandardName` from a rule collapses the pair, and that is what the test `derivesTheApplicableStandardsFromItsOwnRules` checks.

`BuildingCategory` is the second polymorphism, a simpler one: an enum with a body per constant that builds the right subclass, in place of the `if` chain the service would have. `category()` is a method, not `instanceof`: with lazy fetch the object is a Hibernate proxy, and `instanceof` gets it wrong.

A new building type (6.25.1 Smart/Studio, 6.22.2 with electric vehicle charger) comes in as a new subclass, without changing any `switch`.

## Demand Calculation: `demand()` by Group Type

The engine (`DemandEngine`) adds `Drf + Ds + Dc + Dve` without checking the type of any group. Each subclass of `ConsumerUnitGroup` overrides `demand()` and returns its own demand component:

| Subclass | What it calculates | Table |
| :--- | :--- | :--- |
| `ResidentialGroup` | apartment demand × quantity | Quadro 35 |
| `LoadGroup` | each demand component `a` to `i` of DIS-NOR-030 item 6.27, in the body of the `LoadCategory` constant | Tabelas 7, 8, 9, 12, 14, 15, 16, 18/19 and 22 |
| `EvChargingGroup` | points × power | None (the factor is applied afterwards) |

What applies to the whole building lives in the body of each `DemandComponent` constant, in `combine()`, and not in the group. That is where the `Fc` of Quadro 36, obtained from the total number of apartments (Annex I, item 3), the `Fr` of Quadro 37 and the Quadro 33 factor over all charging points (Annex I, item 13) are applied.

The `domain` cannot import `repository`, so it reads the tables through the `NormativeTables` interface; the service supplies a `NormativeTableSet` with the published tables or, for an already submitted project, with the revisions pinned at the first submission (`FixedRevisions`). A missing table or row becomes `MissingNormativeValueException`, which the service turns into a 422 with the name of the table.

Each run saves a `Calculation` with the formulas, the references and the two standard revisions: an old calculation still points to the revision under which it was made.

---

## Recipe: Create an Entity End to End

> **Illustrative example:** adapt the fields and operations to the story's domain.

Example with the `Project` entity.

### 1.1 Domain: `domain/Project.java`

```java
@Entity
@Table(name = "project")
public class Project {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false)
  private String name;

  protected Project() {}

  public Project(String name) {
    this.name = name;
  }

  public Long getId() {
    return id;
  }

  public String getName() {
    return name;
  }
}
```

No Lombok: constructor and getters written by hand. The no-argument constructor is `protected` because JPA requires one. Do not annotate `@Column(name = "...")` just to write the snake_case that Hibernate already generates.

### 1.2 Repository: `repository/ProjectRepository.java`

```java
public interface ProjectRepository extends JpaRepository<Project, Long> {
  List<Project> findByStatus(String status);
}
```

Spring Data implements the interface at runtime. Declare only what goes beyond CRUD; the method name defines the query.

### 1.3 DTOs: `dto/ProjectRequest.java` and `dto/ProjectResponse.java`

```java
public record ProjectRequest(
    @NotBlank(message = "O nome é obrigatório.") String name) {}

public record ProjectResponse(String id, String name) {

  public static ProjectResponse from(Project project) {
    return new ProjectResponse(String.valueOf(project.getId()), project.getName());
  }
}
```

**The `id` goes out as a String.** The front end declares `id: z.string()` and rejects a number. This is the most common error at this step.

The `@NotBlank` message is screen text: it appears to the user as `"name: O nome é obrigatório."` (name is required).

### 1.4 Service: `service/ProjectService.java`

```java
@Service
public class ProjectService {

  private final ProjectRepository repository;

  public ProjectService(ProjectRepository repository) {
    this.repository = repository;
  }

  @Transactional(readOnly = true)
  public Project findById(Long id) {
    return repository.findById(id)
        .orElseThrow(() -> new NotFoundException("Projeto não encontrado."));
  }

  @Transactional
  public Project create(String name) {
    return repository.save(new Project(name));
  }
}
```

Constructor injection, never `@Autowired` on a field. `@Transactional(readOnly = true)` on reads, `@Transactional` on writes.

**This layer knows nothing about HTTP.** It throws `NotFoundException` or `BusinessException`; the `GlobalExceptionHandler` picks the status.

### 1.5 Controller: `controller/ProjectController.java`

```java
@RestController
@RequestMapping("/projects")
public class ProjectController {

  private final ProjectService service;

  public ProjectController(ProjectService service) {
    this.service = service;
  }

  @GetMapping("/{id}")
  public ApiResponse<ProjectResponse> detail(@PathVariable Long id) {
    return ApiResponse.of(ProjectResponse.from(service.findById(id)));
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public ApiResponse<ProjectResponse> create(@Valid @RequestBody ProjectRequest request) {
    return ApiResponse.of(ProjectResponse.from(service.create(request.name())));
  }
}
```

The path **does not repeat `/api`**, which comes from the `context-path`. Every success output is wrapped in `ApiResponse`. No business rules and no SQL in the controller.

### 1.6 Check

Hibernate creates the table on the next boot, because of `ddl-auto=update`. There is no migration to write.

```bash
curl -s localhost:8080/api/projects/1 | python3 -m json.tool
```

`/api/docs` lists the new endpoint.

---

## Recipe: Return a Paginated List

```java
@GetMapping
public ApiResponse<List<ProjectResponse>> list(
    @RequestParam(defaultValue = "1") int page,
    @RequestParam(defaultValue = "20") int pageSize) {

  Page<Project> result = service.findAll(PageRequest.of(page - 1, pageSize));

  return ApiResponse.of(
      result.getContent().stream().map(ProjectResponse::from).toList(),
      new Pagination(result.getTotalElements(), page, pageSize));
}
```

The front end numbers pages from **1** and Spring Data from **0**, hence `page - 1`.

When filters are optional and the sort column varies, the repository builds the JPQL with only the filters provided, as `ProjectRepositoryImpl` does. A user value only goes in through a query parameter; the string receives only fixed text and the name of an enum. Sorting by data from another table, such as the demand of the latest calculation, is a subquery in `ORDER BY`, so that pagination stays in the database.

---

## Recipe: Complete CRUD

Four points beyond what the previous recipes cover.

**The service does not import `dto`.** The controller converts the request into a record of the `service` package (`ProjectParameters` for input, `ProjectListing` for output) and converts back in the response. The conversion lives in a `private static` `parametersOf(request)` at the end of the controller.

**Retry needs a separate bean.** Spring only intercepts `@Transactional` on calls between beans. A retry loop that calls a method of the service itself runs everything in the same transaction, and a transaction that has already violated a constraint is marked for rollback and rejects the second insert. That is why `ProjectCreation` is separate from `ProjectService` and uses `saveAndFlush`: with `save`, the violation only appears at commit, outside the `try`, and the retry never fires.

**State guards live in the service.** `Project.isDraft()` is a pure predicate; the service is what throws `BusinessException`, because `domain` cannot import `error`.

**Deleting an entity with children.** The FK generated by `ddl-auto` has no `ON DELETE CASCADE`. Delete the child explicitly first (`findingRepository.deleteAllByProjectId(id)`); `orphanRemoval` only covers associations the entity owns. The exception is an insert-only child, such as `ProjectEvent`: `@OnDelete(action = OnDeleteAction.CASCADE)` on the FK creates the `ON DELETE CASCADE`, and no `delete` needs to know about it.

---

## Recipe: Signal an Error

```java
throw new NotFoundException("Projeto não encontrado.");                        // 404
throw new BusinessException("O projeto já foi enviado para análise.");         // 400
throw new BusinessException("Já existe um projeto com esse nome.", HttpStatus.CONFLICT);
```

Never catch the exception in the controller to build the response: the `GlobalExceptionHandler` centralizes that.

The message is what the user reads: in Portuguese and without jargon. The front end discards any text with a Java package name or stack trace and shows `"Erro interno. Tente novamente."` (internal error, try again) instead.

---

## Recipe: Run, Format, Validate

| Command | What it does |
| :--- | :--- |
| `docker compose up` | starts database and API in containers, in one command, without a JDK installed |
| `docker compose up -d db` + `./mvnw spring-boot:run` | fast cycle: database in a container, app from the IDE |
| `./mvnw spotless:apply` | formats; **run before the PR** |
| `./mvnw clean verify` | compiles, format-checks and runs the tests |
| `docker compose down -v` | takes everything down and **deletes the database volume** |

---

## Where Things Are

| I need... | It is in |
| :--- | :--- |
| Response envelope | `dto/ApiResponse`, `dto/Pagination` |
| To throw a domain error | `error/NotFoundException`, `error/BusinessException` |
| Error translation to HTTP | `error/GlobalExceptionHandler` |
| Configuration and variables | `src/main/resources/application.properties` |
| Initial development data | `config/DataSeeder` |
| Service input parameters | `service/ProjectParameters` |
| Applicable standards of a building | `service/ApplicableStandards`, `repository/StandardRepository` |
| Normative tables and their codes | `domain/NormativeTable`, `domain/NormativeTableCode`, `service/NormativeTableService` |
| Calculation engine | `domain/DemandEngine`, `domain/DemandComponent`, `service/DemandCalculationService` |
| Table seed in development | `config/NormativeTableSeed` |
| Protocol generation | `utils/Protocols` |
| Project owner rule | `service/ProjectService`, `service/AuthenticatedUser` |
| Registration and profile | `service/UserService`, `controller/UserController` |
| User management and inactive account blocking | `service/UserAdministrationService`, `security/ActiveAccountConverter` |
| Technical review and findings | `service/ProjectReviewService`, `service/FindingService` |
| Protocol history and rework metrics | `service/ProjectEventService`, `service/ProjectHistoryService` |
| API documentation | `/api/docs` |

---

## When You Get Stuck

- **`Non-resolvable parent POM`**: the Spring Boot version in `pom.xml` does not exist in Maven Central. The Initializr id (`4.1.1.RELEASE`) is not the dependency's (`4.1.1`).
- **`Connection refused` on port 5432**: the database is not up. Run `docker compose up -d db`.
- **`Port 8080 already in use`**: another container or application holds the port. `docker ps` shows which; `SERVER_PORT=8081 ./mvnw spring-boot:run` works around it.
- **`JAVA_HOME` pointing to the wrong JDK**: the project requires 21. `java -version` confirms it, and the [`README`](../../app/back/README.md) shows how to point to it.
- **A tutorial does not compile**: it is probably Spring Boot 3.x. Differences in [Before Following an Internet Tutorial](#before-following-an-internet-tutorial).
- **The front end receives the response and does not render**: check that the `id` goes out as a string and that success is wrapped in `data`.
- **Homebrew JDK 21 not on the PATH**: the formula is *keg-only*. Export `JAVA_HOME=/opt/homebrew/opt/openjdk@21/libexec/openjdk.jdk/Contents/Home` or register the JDK with the `sudo ln -sfn ...` that `brew install openjdk@21` prints.
- **`OPTIONS` preflight returning 401**: front end on another domain without `CORS_ALLOWED_ORIGINS`. A front end served by the deploy's own proxy is same-origin and does not need the variable.
- **`500` on every query that touches a new column**: `ddl-auto=update` does not change a column type or add a `NOT NULL` column to a table with rows; it logs a `WARN` at boot and starts with an incomplete schema. With access to the database, run `docker compose down -v` and `DataSeeder` repopulates it. `-v` also deletes the test database, in the same container; recreate it before `verify`:
  ```bash
  docker exec ampere-db-1 psql -U ampere -d ampere -c "CREATE DATABASE ampere_test OWNER ampere;"
  ```
  Without access to the database, as on a managed deploy: set `DDL_AUTO=create`, restart and **remove the variable** before restarting again. While it exists, every restart erases the data. Pending item 23 in [`../pendencias.md`](../pendencias.md).
