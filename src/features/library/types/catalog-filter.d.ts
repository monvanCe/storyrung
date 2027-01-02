// Katalogdaki tür süzgeci; `GET /v1/library?kind=` (story / series) değerlerine karşılık gelir, "all" parametre göndermez.
type CatalogKind = "all" | "story" | "series";
