// Shared paths and pilot-city defaults for the Corcoué-sur-Logne pipeline.
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url)); // scripts/lib
export const SCRIPTS = path.resolve(HERE, "..");
export const CITY = path.resolve(SCRIPTS, "..");
export const REPO = path.resolve(CITY, "..", "..");
export const ARCHETYPES = path.join(REPO, "assets", "typology", "archetypes");
export const RAW = path.join(CITY, "data", "raw");
export const MODEL = path.join(CITY, "model");

// The postal code 44650 is shared by three communes; COMMUNE_NAME picks the
// pilot one (INSEE 44156) among them.
export const POSTAL_CODE = "44650";
export const COMMUNE_NAME = "Corcoué-sur-Logne";
export const CITY_SLUG = "44650-corcoue-sur-logne";
