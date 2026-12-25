import React from 'react';

interface Props {
    /** A new value (the address) clears the error, so the visitor can move on to another page. */
    resetKey?: string;
    /** Shown instead of the message, for parts the page can do without. */
    fallback?: React.ReactNode;
    children: React.ReactNode;
}

/** Without this, one part that fails to load leaves the whole site blank. */
export class LoadErrorBoundary extends React.Component<Props, { failed: boolean }> {
    state = { failed: false };

    static getDerivedStateFromError() {
        return { failed: true };
    }

    componentDidUpdate(prev: Props) {
        if (this.state.failed && prev.resetKey !== this.props.resetKey) this.setState({ failed: false });
    }

    render() {
        if (!this.state.failed) return this.props.children;
        if (this.props.fallback !== undefined) return this.props.fallback;
        return (
            <div role="alert" className="flex flex-col items-center justify-center min-h-[60vh] gap-4 px-4 pt-24 text-center">
                <h1 className="text-2xl font-bold text-ink">This page did not open</h1>
                <p className="text-muted">Check your internet connection and try again.</p>
                <button type="button" onClick={() => window.location.reload()} className="min-h-12 px-6 rounded-control bg-ink text-white font-semibold">
                    Try again
                </button>
            </div>
        );
    }
}
