-- Os calendários são fixos. O conflito por tipo preserva registros existentes.
INSERT INTO "Calendar" ("id", "kind", "name") VALUES
  ('10000000-0000-4000-8000-000000000001', 'VICENTINOS', 'Vicentinos'),
  ('10000000-0000-4000-8000-000000000002', 'METROPOLITANO', 'Metropolitano'),
  ('10000000-0000-4000-8000-000000000003', 'CENTRAL', 'Central')
ON CONFLICT ("kind") DO NOTHING;
