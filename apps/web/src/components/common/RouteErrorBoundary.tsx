import React from "react";
import { recoverRouteAsset } from "../../utils/routeAssetRecovery";

interface State {
  hasError: boolean;
}

export default class RouteErrorBoundary extends React.Component<
  React.PropsWithChildren,
  State
> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // Record the exception type and component stack, without form values or URLs.
    console.error("DrivePilot route render failed", error.name, info.componentStack);

    recoverRouteAsset(error, {
      online: navigator.onLine,
      getStorage: () => window.sessionStorage,
      reload: () => window.location.reload(),
    });
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <main className="route-error" role="alert">
        <div>
          <p className="route-error__eyebrow">Drive Pilot</p>
          <h1>We couldn&apos;t load this page</h1>
          <p>Try again, or return to your dashboard if the problem continues.</p>
          <div className="route-error__actions">
            <button type="button" onClick={() => window.location.reload()}>
              Try again
            </button>
            <a href="/">Return home</a>
          </div>
        </div>
      </main>
    );
  }
}
