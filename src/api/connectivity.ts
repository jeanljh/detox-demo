type Listener = (online: boolean) => void;

// Based on request results, so tests can fake "offline" from the mock server.
class Connectivity {
  private online = true;
  private listeners = new Set<Listener>();

  report(online: boolean): void {
    if (online === this.online) {
      return;
    }
    this.online = online;
    this.listeners.forEach(l => l(online));
  }

  isOnline(): boolean {
    return this.online;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}

export const connectivity = new Connectivity();
