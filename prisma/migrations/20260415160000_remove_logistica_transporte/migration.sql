-- Drop tables that will be replaced by external API data
DROP TABLE IF EXISTS "transportes";
DROP TABLE IF EXISTS "logisticas";

-- Drop enums no longer needed
DROP TYPE IF EXISTS "StatusTransporte";
DROP TYPE IF EXISTS "StatusLogistica";
