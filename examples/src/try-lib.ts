import { FlagManager, HttpConfigLoader } from "@switchboard/flags";

async function main() {
  const loader = new HttpConfigLoader(process.env.CONFIG_URL || 'http://localhost:4000');
  const registry = await loader.load();
  const manager = FlagManager.from(registry);

  const user = { id: 'user_123', accountTier: 'pro' };

  const enabled = manager.isEnabled(user, 'newEditorUI');
  const variant = manager.getVariant(user, 'abTest2025');
  console.log({ enabled, variant });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
