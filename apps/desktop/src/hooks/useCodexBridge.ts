import { listen } from "@tauri-apps/api/event";
import { useEffect } from "react";
import type { CodexDiscoverySnapshot } from "@contextpilot/shared";

type UseCodexBridgeOptions = {
  onSnapshotSynced?: () => void;
};

export function useCodexBridge({ onSnapshotSynced }: UseCodexBridgeOptions = {}) {
  useEffect(() => {
    let unlisten = () => {};

    void listen<CodexDiscoverySnapshot>("contextpilot://codex-snapshot", async (event) => {
      try {
        await fetch("/api/integration/codex/snapshot", {
          method: "POST",
          headers: {
            "content-type": "application/json",
          },
          body: JSON.stringify(event.payload),
        });

        onSnapshotSynced?.();
      } catch {
        // Ignore transient local sync errors and wait for the next watcher event.
      }
    }).then((dispose) => {
      unlisten = dispose;
    });

    return () => {
      unlisten();
    };
  }, [onSnapshotSynced]);
}
