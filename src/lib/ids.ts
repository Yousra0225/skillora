const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** Guards route params before they reach a uuid column (invalid ids → 404, not 500). */
export const isUuid = (v: unknown): v is string => typeof v === "string" && UUID.test(v);
