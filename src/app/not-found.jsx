import Link from "next/link";

const btn =
    "btn min-h-[46px] rounded-[7px] px-5 text-[13px] font-[650] shadow-none transition hover:-translate-y-0.5";

export default function NotFound() {
    return (
        <main className="mx-auto min-h-[380px] max-w-[1184px] px-7 pt-[46px] pb-20 max-[680px]:px-5 max-[680px]:pt-[30px] max-[680px]:pb-[60px]">
            <section className="rounded-lg border border-dashed border-[#303b33] px-5 py-12 text-center text-[#a5aea7]">
                <svg
                    width="120"
                    height="80"
                    viewBox="0 0 120 80"
                    aria-hidden="true"
                    className="mx-auto mb-3.5"
                >
                    <rect
                        x="10"
                        y="34"
                        width="100"
                        height="12"
                        rx="6"
                        className="fill-[#303b33]"
                    />
                    <rect
                        x="18"
                        y="16"
                        width="14"
                        height="48"
                        rx="5"
                        className="fill-orange-400"
                    />
                    <rect
                        x="88"
                        y="16"
                        width="14"
                        height="48"
                        rx="5"
                        className="fill-orange-400"
                    />
                    <rect
                        x="6"
                        y="24"
                        width="10"
                        height="32"
                        rx="4"
                        className="fill-[#222a24] stroke-orange-400 stroke-2"
                    />
                    <rect
                        x="104"
                        y="24"
                        width="10"
                        height="32"
                        rx="4"
                        className="fill-[#222a24] stroke-orange-400 stroke-2"
                    />
                </svg>
                <p className="font-mono text-[11px] font-semibold tracking-[.13em] text-orange-400">
                    404 · NOT FOUND
                </p>
                <h1>This page isn&apos;t here.</h1>
                <p>Try a class, visit the community, or head back to MyGym.</p>
                <div className="mt-[29px] flex flex-wrap justify-center gap-3">
                    <Link
                        href="/"
                        className={`${btn} btn-primary hover:bg-orange-300`}
                    >
                        Back home
                    </Link>
                    <Link
                        href="/classes"
                        className={`${btn} border-[#657067] bg-transparent text-[#f5f7f3] hover:border-orange-400 hover:text-orange-400!`}
                    >
                        Browse classes
                    </Link>
                </div>
            </section>
        </main>
    );
}
