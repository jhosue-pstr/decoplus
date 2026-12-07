export type CrudState = { error?: string; success?: string } | undefined;

export type CrudAction = (
  state: CrudState,
  formData: FormData,
) => Promise<CrudState>;
