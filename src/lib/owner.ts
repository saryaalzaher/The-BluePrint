export function ownerKey(identity: { stage: string; sub: string }): string {
  return identity.stage + ":" + identity.sub;
}
