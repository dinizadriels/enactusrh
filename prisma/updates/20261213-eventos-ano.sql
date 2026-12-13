-- Eventos antigos não têm ano definido. Não deduzir o ano pela criação da ficha.
ALTER TABLE "events" ADD COLUMN IF NOT EXISTS "year" INTEGER;
