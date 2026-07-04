import { syncProductCatalog } from "../services/dbService";

const result = syncProductCatalog();
console.log(`Produktkatalog synchronisiert: total=${result.total}, inserted=${result.inserted}, updated=${result.updated}`);
