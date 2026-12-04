import { HassEntityState } from "home-assistant-js-websocket";
import { computeDomain } from "./compute-domain";

export function computeStateDomain(stateObj: HassEntityState) {
  return computeDomain(stateObj.entity_id);
}
