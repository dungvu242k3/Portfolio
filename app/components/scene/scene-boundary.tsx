import { Component, type ReactNode } from 'react';

type Props = { children: ReactNode; onUnavailable: () => void };

export class SceneBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    if (import.meta.env.DEV) console.warn('Workspace renderer stopped:', error.message);
    this.props.onUnavailable();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
