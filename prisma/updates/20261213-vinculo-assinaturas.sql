-- Procedimento manual para recuperar vínculos de coletas antigas. Não faz parte do deploy.
-- Exige a estrutura criada por 20261213-assinaturas.sql.
BEGIN;

-- As coletas antigas guardavam só uma cópia. Não vincular por título nem a um
-- documento que tenha sido recriado depois da publicação.
WITH correspondencias AS (
  SELECT c.id, min(d.id) AS origem
  FROM "signature_collections" c
  JOIN "repository_docs" d ON d."fileUrl" = c."fileUrl" AND d.title = c.title AND d."createdAt" <= c."createdAt"
  GROUP BY c.id
  HAVING count(*) = 1
)
UPDATE "signature_collections" c SET "sourceId" = m.origem
FROM correspondencias m WHERE c.id = m.id;

-- Sem uma origem inequívoca, retire a publicação e preserve o histórico privado.
UPDATE "signature_collections" SET "closedAt" = CURRENT_TIMESTAMP
WHERE "sourceId" IS NULL AND "closedAt" IS NULL;

COMMIT;
