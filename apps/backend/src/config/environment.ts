export function validate(env: Record<string, string>) {
  const url =
    env.DATABASE_URL ?? "postgres://postgres:expim@127.0.0.1:56387/expim";
  if (!["postgres:", "postgresql:"].includes(new URL(url).protocol))
    throw Error("Invalid DATABASE_URL");
  if (!["true", "false"].includes(env.DEMO_SEED ?? "false"))
    throw Error("Invalid DEMO_SEED");
  return {
    ...env,
    DATABASE_URL: url,
    DEMO_SEED: env.DEMO_SEED === "true",
    HOST: env.HOST ?? "127.0.0.1",
  };
}
