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
import ClassCard from "@/components/ClassCard";
import PostCard from "@/components/PostCard";
import { SiteFooter, SiteHeader } from "@/components/SiteShell";
import HeroBanner from "@/components/HeroBanner";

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
        error: categoryError,
        isLoading: categoryLoading,
        mutate: retryCategories,
    } = useSWR("/categories", fetcher, { shouldRetryOnError: false });
    const classes = collection(classResponse, "classes");
    const posts = collection(postResponse, "posts");
    const categories = collection(categoryResponse, "categories");
    return (
        <>
            <SiteHeader />
            <main>
                <HeroBanner></HeroBanner>
                {/* <section className="home-hero">
                    <img
                        src="/mygym-hero.png"
                        alt="Athlete building strength in a modern gym"
                        className="hero-image"
                    />
                    <div className="hero-content">
                        <div className="hero-copy">
                            <div className="hero-kicker">
                                <span className="kicker-line" /> TRAIN WITH
                                PURPOSE
                            </div>
                            <h1 className="hero-title">
                                BUILD YOUR STRENGTH.
                                <br />
                                <span>TRANSFORM</span> YOUR LIFE.
                            </h1>
                            <p className="hero-description">
                                Discover professional fitness classes, learn
                                from expert trainers, and become part of a
                                supportive fitness community.
                            </p>
                            <div className="hero-actions">
                                <Link
                                    href="/classes"
                                    className="btn button button-lime"
                                >
                                    Explore classes <ArrowRight size={16} />
                                </Link>
                                <Link
                                    href="/register"
                                    className="btn button button-outline"
                                >
                                    Join MyGym
                                </Link>
                            </div>
                            <div className="hero-note">
                                <span>
                                    A stronger you starts with showing up.
                                </span>
                            </div>
                        </div>
                    </div>
                </section> */}
                <section className="section" aria-labelledby="featured-classes">
                    <div className="section-inner">
                        <div className="section-heading">
                            <div>
                                <p className="eyebrow">
                                    FIND YOUR NEXT SESSION
                                </p>
                                <h2
                                    id="featured-classes"
                                    className="section-title"
                                >
                                    Classes made for the way you move.
                                </h2>
                            </div>
                            <Link href="/classes" className="inline-link">
                                All classes <ArrowUpRight size={16} />
                            </Link>
                        </div>
                        {classError ? (
                            <div className="error-state" role="alert">
                                <h3>Featured classes couldn&apos;t load</h3>
                                <p>{getErrorMessage(classError)}</p>
                                <button
                                    type="button"
                                    className="btn button button-outline button-small"
                                    onClick={() => retryClasses()}
                                >
                                    Try again
                                </button>
                            </div>
                        ) : classesLoading ? (
                            <div className="loading-state" aria-busy="true">
                                <span
                                    className="loading loading-spinner"
                                    aria-hidden="true"
                                />
                                Loading featured classes…
                            </div>
                        ) : classes.length ? (
                            <div className="class-grid">
                                {classes.slice(0, 6).map((item) => (
                                    <ClassCard
                                        key={item._id || item.id}
                                        item={item}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="empty-state">
                                <Dumbbell className="empty-icon" size={26} />
                                <h3>More classes are on the way</h3>
                                <p>
                                    Browse the current schedule to find your
                                    next session.
                                </p>
                                <Link href="/classes" className="inline-link">
                                    Browse classes <ArrowRight size={15} />
                                </Link>
                            </div>
                        )}
                    </div>
                </section>
                <section className="section category-section">
                    <div className="section-inner">
                        <p className="eyebrow">TRAIN YOUR WAY</p>
                        <div className="section-heading">
                            <h2 className="section-title">
                                A good fit for every goal.
                            </h2>
                            <span className="muted small">
                                Find your rhythm, build your routine.
                            </span>
                        </div>
                        {categoryError ? (
                            <div className="error-state" role="alert">
                                Categories couldn&apos;t load.{" "}
                                {getErrorMessage(categoryError)}{" "}
                                <button
                                    type="button"
                                    className="btn button button-outline button-small"
                                    onClick={() => retryCategories()}
                                >
                                    Try again
                                </button>
                            </div>
                        ) : categoryLoading ? (
                            <div className="loading-state" aria-busy="true">
                                <span
                                    className="loading loading-spinner"
                                    aria-hidden="true"
                                />
                                Loading categories…
                            </div>
                        ) : categories.length ? (
                            <div className="category-grid">
                                {categories
                                    .slice(0, 6)
                                    .map((category, index) => {
                                        const name =
                                            typeof category === "string"
                                                ? category
                                                : category.name ||
                                                  category.title;
                                        const Icon =
                                            categoryIcons[
                                                index % categoryIcons.length
                                            ];
                                        return (
                                            <Link
                                                href={`/classes?category=${encodeURIComponent(name)}`}
                                                className="category-tile"
                                                key={
                                                    category._id ||
                                                    category.id ||
                                                    name
                                                }
                                            >
                                                <Icon
                                                    className="category-icon"
                                                    size={20}
                                                />
                                                <strong>{name}</strong>
                                            </Link>
                                        );
                                    })}
                            </div>
                        ) : (
                            <div className="empty-state">
                                <p>No class categories are available yet.</p>
                            </div>
                        )}
                    </div>
                </section>
                <section className="section">
                    <div className="section-inner">
                        <p className="eyebrow">THE MYGYM DIFFERENCE</p>
                        <h2 className="section-title">
                            More than a place to work out.
                        </h2>
                        <div className="benefit-grid">
                            {[
                                [
                                    "Expert trainers",
                                    "Learn from coaches who meet you where you are.",
                                    Users,
                                ],
                                [
                                    "Classes that click",
                                    "Thoughtful sessions that fit real goals and busy lives.",
                                    Dumbbell,
                                ],
                                [
                                    "A real community",
                                    "Find encouragement, share progress, and keep showing up.",
                                    HeartPulse,
                                ],
                                [
                                    "Progress that lasts",
                                    "Build habits that grow with you, one session at a time.",
                                    Sparkles,
                                ],
                            ].map(([title, copy, Icon]) => (
                                <article className="benefit" key={title}>
                                    <Icon className="benefit-icon" size={22} />
                                    <h3>{title}</h3>
                                    <p>{copy}</p>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>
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
