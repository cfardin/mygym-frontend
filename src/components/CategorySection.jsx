"use client";

import Link from "next/link";
import {

    Dumbbell,
    HeartPulse,
    Sparkles,
    Zap,
} from "lucide-react";
import useSWR from "swr";
import api, { getErrorMessage, getPayload } from "@/lib/api";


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

const CategorySections = () => {
    const {
        data: classResponse,
    } = useSWR("/classes/featured", fetcher, { shouldRetryOnError: false });
    const {
        data: postResponse,
    } = useSWR("/posts/latest", fetcher, { shouldRetryOnError: false });
    const {
        data: categoryResponse,
        error: categoryError,
        isLoading: categoryLoading,
        mutate: retryCategories,
    } = useSWR("/categories", fetcher, { shouldRetryOnError: false });

    const categories = collection(categoryResponse, "categories");
    return (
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
                        {categories.slice(0, 6).map((category, index) => {
                            const name =
                                typeof category === "string"
                                    ? category
                                    : category.name || category.title;
                            const Icon =
                                categoryIcons[index % categoryIcons.length];
                            return (
                                <Link
                                    href={`/classes?category=${encodeURIComponent(name)}`}
                                    className="category-tile"
                                    key={category._id || category.id || name}
                                >
                                    <Icon className="category-icon" size={20} />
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
    );
};

export default CategorySections;
