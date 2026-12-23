import type { MuscleId } from "./muscles";

/** Named muscle nodes in public/models/human-anatomy.glb. */
export const MUSCLE_NODES: Record<MuscleId, readonly string[]> = {
  chest: ["pec_major_upper", "pec_major_lower"],
  delts: ["anterior_delt", "lateral_delt", "posterior_delt"],
  lats: ["upper_lats", "lower_lats", "teres_major"],
  upperBack: ["upper_traps", "mid_traps", "lower_traps", "rhomboids"],
  biceps: ["biceps", "brachialis"],
  triceps: ["triceps_long", "triceps_lateral", "triceps_medial"],
  forearms: ["forearm_flexors", "forearm_extensors", "brachioradialis"],
  abs: ["rectus_abdominis", "obliques", "transverse_abdominis"],
  obliques: ["obliques"],
  lowerBack: ["erector_spinae"],
  hipFlexors: ["hip_flexors"],
  adductors: ["adductors"],
  glutes: ["glute_max", "glute_med"],
  quads: ["rectus_femoris", "vastus_group"],
  hamstrings: ["lateral_hamstrings", "medial_hamstrings"],
  calves: ["gastrocnemius", "soleus"],
  tibialis: ["tibialis_anterior", "fibularis"],
};

export const CONTEXT_NODES = ["body_context", "context_bone", "context_tendon"] as const;
export const SKIN_NODE = "context_skin";

export function nodesForMuscles(muscles: readonly MuscleId[]): Set<string> {
  const nodes = new Set<string>();
  for (const id of muscles) {
    for (const node of MUSCLE_NODES[id]) nodes.add(node);
  }
  return nodes;
}

export function nodesForMuscle(id: MuscleId): readonly string[] {
  return MUSCLE_NODES[id];
}
