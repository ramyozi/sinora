import type { OsmCityData } from "../../../services/activities/osm/build";

// ============================================================================
// Lieux de loisirs par ville. Données © les contributeurs d'OpenStreetMap,
// licence ODbL (https://www.openstreetmap.org/copyright).
// ----------------------------------------------------------------------------
// FICHIER AUTO-GENERE par scripts/osm/build-leisure.mts. Ne pas editer a la main.
// ============================================================================

import city0 from "./pekin.json";
import city1 from "./shanghai.json";
import city2 from "./chengdu.json";
import city3 from "./hong-kong.json";
import city4 from "./hangzhou.json";
import city5 from "./suzhou.json";
import city6 from "./kunming.json";
import city7 from "./harbin.json";
import city8 from "./datong.json";
import city9 from "./yangshuo.json";
import city10 from "./zhangjiajie.json";
import city11 from "./guangzhou.json";
import city12 from "./shenzhen.json";
import city13 from "./foshan.json";
import city14 from "./macao.json";
import city15 from "./nanjing.json";
import city16 from "./qingdao.json";
import city17 from "./tianjin.json";
import city18 from "./wuhan.json";
import city19 from "./xiangyang.json";
import city20 from "./zhengzhou.json";
import city21 from "./urumqi.json";
import city22 from "./nanning.json";

export const osmLeisureByCity: Record<string, OsmCityData> = {
  "pekin": city0 as OsmCityData,
  "shanghai": city1 as OsmCityData,
  "chengdu": city2 as OsmCityData,
  "hong-kong": city3 as OsmCityData,
  "hangzhou": city4 as OsmCityData,
  "suzhou": city5 as OsmCityData,
  "kunming": city6 as OsmCityData,
  "harbin": city7 as OsmCityData,
  "datong": city8 as OsmCityData,
  "yangshuo": city9 as OsmCityData,
  "zhangjiajie": city10 as OsmCityData,
  "guangzhou": city11 as OsmCityData,
  "shenzhen": city12 as OsmCityData,
  "foshan": city13 as OsmCityData,
  "macao": city14 as OsmCityData,
  "nanjing": city15 as OsmCityData,
  "qingdao": city16 as OsmCityData,
  "tianjin": city17 as OsmCityData,
  "wuhan": city18 as OsmCityData,
  "xiangyang": city19 as OsmCityData,
  "zhengzhou": city20 as OsmCityData,
  "urumqi": city21 as OsmCityData,
  "nanning": city22 as OsmCityData,
};
