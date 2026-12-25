"use client";

import Link from "next/link";
import {
    ArrowRight,
    ArrowUpRight,
    Dumbbell,
    HeartPulse,
    Sparkles,
    Users,
    Zap,
} from "lucide-react";
import useSWR from "swr";
import api, { getErrorMessage, getPayload } from "@/lib/api";
import PostCard from "@/components/PostCard";
import { SiteFooter, SiteHeader } from "@/components/SiteShell";
import HeroBanner from "@/components/HeroBanner";
import Classes from "@/components/FeaturedClasses";
import BMICalculator from "@/components/BMICalculator";
import CategorySection from "@/components/CategorySection";
import GymFeatures from "@/components/GymSection";

const fetcher = (url) => api.get(url).then(getPayload);
const categoryIcons = [
    HeartPulse,
    Zap,
    Dumbbell,
    Sparkles,
    HeartPulse,
    Dumbbell,
];
const collection = (data, key) =>
    Array.isArray(data) ? data : data?.[key] || [];

export default function HomePage() {
    const {
        data: classResponse,
        error: classError,
        isLoading: classesLoading,
        mutate: retryClasses,
    } = useSWR("/classes/featured", fetcher, { shouldRetryOnError: false });
    const {
        data: postResponse,
        error: postError,
        isLoading: postsLoading,
        mutate: retryPosts,
    } = useSWR("/posts/latest", fetcher, { shouldRetryOnError: false });
    const {
        data: categoryResponse,
    } = useSWR("/categories", fetcher, { shouldRetryOnError: false });
    const posts = collection(postResponse, "posts");
    return (
        <>
            <SiteHeader />
            <main>

                {/* hero section */}
                <HeroBanner></HeroBanner>

                {/* classes section */}
                <Classes></Classes>

                {/* Bmi calculator */}
                <BMICalculator></BMICalculator>

                {/* category section */}
                <CategorySection></CategorySection>
            
         
                {/* gym features */}
                <GymFeatures></GymFeatures>



                <section
                    className="section"
                    style={{ paddingTop: 20 }}
                    aria-labelledby="community-latest"
                >
                    <div className="section-inner">
                        <div className="section-heading">
                            <div>
                                <p className="eyebrow">FROM THE COMMUNITY</p>
                                <h2
                                    id="community-latest"
                                    className="section-title"
                                >
                                    Progress is better shared.
                                </h2>
                            </div>
                            <Link href="/community" className="inline-link">
                                Meet the community <ArrowUpRight size={16} />
                            </Link>
                        </div>
                        {postError ? (
                            <div className="error-state" role="alert">
                                <h3>Community posts couldn&apos;t load</h3>
                                <p>{getErrorMessage(postError)}</p>
                                <button
                                    type="button"
                                    className="btn button button-outline button-small"
                                    onClick={() => retryPosts()}
                                >
                                    Try again
                                </button>
                            </div>
                        ) : postsLoading ? (
                            <div className="loading-state" aria-busy="true">
                                <span
                                    className="loading loading-spinner"
                                    aria-hidden="true"
                                />
                                Loading community posts…
                            </div>
                        ) : posts.length ? (
                            <div className="post-grid">
                                {posts.slice(0, 4).map((post) => (
                                    <PostCard
                                        key={post._id || post.id}
                                        post={post}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="empty-state">
                                <Users className="empty-icon" size={25} />
                                <h3>
                                    Good things happen when we show up together.
                                </h3>
                                <p>
                                    Community stories and training advice will
                                    appear here.
                                </p>
                                <Link href="/community" className="inline-link">
                                    Explore community <ArrowRight size={15} />
                                </Link>
                            </div>
                        )}
                    </div>
                </section>
                <section className="section" style={{ paddingTop: 5 }}>
                    <div className="section-inner">
                        <div className="cta-panel">
                            <div>
                                <p className="eyebrow">SHARE WHAT YOU KNOW</p>
                                <h2>Ready to help someone get stronger?</h2>
                                <p>
                                    Bring your experience and energy to the
                                    MyGym community as a trainer.
                                </p>
                            </div>
                            <Link
                                href="/dashboard/user/apply-trainer"
                                className="btn button button-lime"
                            >
                                Become a trainer <ArrowRight size={16} />
                            </Link>
                        </div>
                    </div>
                </section>
            </main>
            <SiteFooter />
        </>
    );
}
