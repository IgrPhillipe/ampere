/** The ids the column moves the focus to, shared by the panel and its rows. */
export const findingRowId = (id: string) => `apontamento-${id}`;

export const findingEditButtonId = (id: string) => `${findingRowId(id)}-editar`;

export const COMPOSER_TRIGGER_ID = "novo-apontamento-botao";
