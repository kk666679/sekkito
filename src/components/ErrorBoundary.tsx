"use client";
import { Icon } from "@/components/icons/Icon";
import { Component, type ReactNode } from "react";
import { Alert, AlertPenerangan, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <main className="mx-auto flex min-h-[60dvh] max-w-xl flex-col items-center justify-center gap-4 px-4 py-12">
          <Alert variant="destructive" className="w-full">
            <Icon name="triangle-alert" aria-hidden="true" />
            <AlertTitle>Ralat berlaku</AlertTitle>
            <AlertPenerangan>{this.state.error.message}</AlertPenerangan>
          </Alert>
          <Button type="button" size="lg" onClick={() => window.location.reload()}>
            <Icon name="refresh-cw" size={15} aria-hidden="true" />
            Muat semula
          </Button>
        </main>
      );
    }
    return this.props.children;
  }
}
