export default function Loading() {
    return (
        <main className="page-content" aria-busy="true" aria-live="polite">
            <div className="loading-state">
                <span
                    className="loading loading-spinner loading-md"
                    aria-hidden="true"
                />
                Loading MyGym…
            </div>
        </main>
    );
}
