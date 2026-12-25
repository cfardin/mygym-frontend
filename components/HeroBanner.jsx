import { ArrowRight } from "lucide-react";
import Link from "next/link";

const btn =
    "btn min-h-[46px] gap-[9px] rounded-[7px] px-5 text-[13px] font-[650] shadow-none transition hover:-translate-y-0.5";

const HeroBanner = () => {
    return (
        <section className="relative flex min-h-[min(700px,calc(100svh-76px))] items-center overflow-hidden bg-[#111711] before:absolute before:inset-0 before:z-1 before:bg-[linear-gradient(90deg,#101411_0%,rgb(16_20_17/94%)_30%,rgb(16_20_17/26%)_72%,rgb(16_20_17/18%)_100%),linear-gradient(0deg,#101411_0%,transparent_25%)] before:content-[''] max-[680px]:min-h-[680px] max-[680px]:before:bg-[linear-gradient(90deg,#101411ed,#10141180),linear-gradient(0deg,#101411_0%,transparent_60%)]">
            <img
                src="/mygym-hero.png"
                alt="Athlete building strength in a modern gym"
                className="absolute inset-y-0 right-0 h-full w-[73%] object-cover object-[58%_40%] max-[680px]:w-full max-[680px]:object-[63%_center] max-[680px]:opacity-55"
            />

            <div className="relative z-2 container mx-auto px-7 max-[680px]:px-5.25">
                <div className="max-w-157.5">
                    <div className="inline-flex items-center gap-2.5 font-mono text-[11px] font-semibold uppercase tracking-[.14em] text-primary">
                        <span className="h-px w-7.5 bg-primary" /> TRAIN WITH PURPOSE
                    </div>
                    <h1 className="mt-6 mb-4.75 max-w-172.5 text-balance text-[clamp(43px,6.4vw,84px)] font-[750] leading-[.98] tracking-[-.075em]">
                        BUILD YOUR STRENGTH.
                        <br />
                        <span className="text-orange-400">TRANSFORM</span> YOUR LIFE.
                    </h1>
                    <p className="max-w-118.75 text-base leading-[1.7] text-[#c2c9c2] max-[680px]:text-sm">
                        Discover professional fitness classes, learn from expert
                        trainers, and become part of a supportive fitness
                        community.
                    </p>
                    <div className="mt-7.25 flex flex-wrap gap-3">
                        <Link
                            href="/classes"
                            className={`${btn} btn-primary text-primary-content! hover:bg-[#c8ff68]`}
                        >
                            Explore classes <ArrowRight size={16} />
                        </Link>
                        <Link
                            href="/register"
                            className={`${btn} border-[#657067] bg-transparent hover:border-primary hover:text-primary!`}
                        >
                            Join MyGym
                        </Link>
                    </div>
                    <div className="mt-11.5 text-xs text-muted">
                        A stronger you starts with showing up.
                    </div>
                </div>
            </div>
        </section>
    );
};

export default HeroBanner;