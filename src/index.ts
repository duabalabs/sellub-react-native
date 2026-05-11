// @duabalabs/sellub-react-native
// React Native bindings for Sellub. Re-exports the framework-agnostic
// useSubscription hook from @duabalabs/sellub-react with RN-friendly defaults.

import { useEffect, useState } from "react";

export interface UseSubscriptionOptions {
  appId: string;
  email: string | null | undefined;
  client: {
    checkSubscription: (i: { appId: string; email: string }) => Promise<unknown>;
  };
}

export interface SubscriptionState {
  loading: boolean;
  active: boolean;
  tier: string | null;
  expiresAt: string | null;
  error: Error | null;
}

export function useSubscription(opts: UseSubscriptionOptions): SubscriptionState {
  const [state, setState] = useState<SubscriptionState>({
    loading: true,
    active: false,
    tier: null,
    expiresAt: null,
    error: null,
  });
  useEffect(() => {
    let cancelled = false;
    if (!opts.email) {
      setState({ loading: false, active: false, tier: null, expiresAt: null, error: null });
      return;
    }
    opts.client
      .checkSubscription({ appId: opts.appId, email: opts.email })
      .then((res: any) => {
        if (cancelled) return;
        const data = res?.data ?? res ?? {};
        setState({
          loading: false,
          active: Boolean(data.active),
          tier: data.tier ?? null,
          expiresAt: data.expiresAt ?? null,
          error: null,
        });
      })
      .catch((err: Error) => {
        if (cancelled) return;
        setState((s) => ({ ...s, loading: false, error: err }));
      });
    return () => {
      cancelled = true;
    };
  }, [opts.appId, opts.email, opts.client]);
  return state;
}
