export type Scenario =
  | { type: 'error'; status: number; code?: string; message?: string; times?: number }
  | { type: 'latency'; delayMs: number; times?: number }
  | { type: 'network'; times?: number }
  | { type: 'empty'; times?: number }
  // Fails `failTimes` calls, then recovers.
  | { type: 'flaky'; failTimes: number; status?: number };

export interface ScenarioRule {
  route: string;
  scenario: Scenario;
  hits: number;
}

export const routeKey = (method: string, url: string): string => `${method.toUpperCase()} ${url}`;

export class ScenarioRegistry {
  private rules = new Map<string, ScenarioRule>();

  set(route: string, scenario: Scenario): ScenarioRule {
    const rule = { route, scenario, hits: 0 };
    this.rules.set(route, rule);
    return rule;
  }

  clear(): void {
    this.rules.clear();
  }

  list(): ScenarioRule[] {
    return [...this.rules.values()];
  }

  take(route: string): Scenario | undefined {
    const rule = this.rules.get(route);
    if (!rule) {
      return undefined;
    }
    rule.hits += 1;
    const s = rule.scenario;
    if (s.type === 'flaky') {
      if (rule.hits > s.failTimes) {
        return undefined;
      }
      return s;
    }
    if (s.times !== undefined && rule.hits >= s.times) {
      this.rules.delete(route);
    }
    return s;
  }
}
