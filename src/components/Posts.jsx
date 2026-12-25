"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, Users } from "lucide-react";
import useSWR from "swr";
import api, { getErrorMessage, getPayload } from "@/lib/api";
import PostCard from "@/src/components/PostCard";

const fetcher = (url) => api.get(url).then(getPayload);

const collection = (data, key) =>
    Array.isArray(data) ? data : data?.[key] || [];

const Posts = () => {
    const {
        data: postResponse,
        error: postError,
        isLoading: postsLoading,
        mutate: retryPosts,
    } = useSWR("/posts/latest", fetcher, { shouldRetryOnError: false });

    const posts = collection(postResponse, "posts");
    return (
        <section
            className="section"
            style={{ paddingTop: 20 }}
            aria-labelledby="community-latest"
        >
            <div className="section-inner">
                <div className="section-heading">
                    <div>
                        <p className="eyebrow">FROM THE COMMUNITY</p>
                        <h2 id="community-latest" className="section-title">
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
                            <PostCard key={post._id || post.id} post={post} />
                        ))}
                    </div>
                ) : (
                    <div className="empty-state">
                        <Users className="empty-icon" size={25} />
                        <h3>Good things happen when we show up together.</h3>
                        <p>
                            Community stories and training advice will appear
                            here.
                        </p>
                        <Link href="/community" className="inline-link">
                            Explore community <ArrowRight size={15} />
                        </Link>
                    </div>
                )}
            </div>
        </section>
    );
};

export default Posts;
