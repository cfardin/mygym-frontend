
import Link from "next/link";
import {
    ArrowRight,
    ArrowUpRight,
    Dumbbell,
} from "lucide-react";
import useSWR from "swr";
import api, { getErrorMessage, getPayload } from "@/lib/api";
import ClassCard from "@/src/components/ClassCard";

const fetcher = (url) => api.get(url).then(getPayload);

const collection = (data, key) =>
    Array.isArray(data) ? data : data?.[key] || [];


const FeaturedClasses = () => {
    const {
        data: classResponse,
        error: classError,
        isLoading: classesLoading,
        mutate: retryClasses,
    } = useSWR("/classes/featured", fetcher, { shouldRetryOnError: false });

    const classes = collection(classResponse, "classes");

    return (
        <section className="section" aria-labelledby="featured-classes">
            <div className="section-inner">
                <div className="section-heading">
                    <div>
                        <p className="eyebrow">FIND YOUR NEXT SESSION</p>
                        <h2 id="featured-classes" className="section-title">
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
                            <ClassCard key={item._id || item.id} item={item} />
                        ))}
                    </div>
                ) : (
                    <div className="empty-state">
                        <Dumbbell className="empty-icon" size={26} />
                        <h3>More classes are on the way</h3>
                        <p>
                            Browse the current schedule to find your next
                            session.
                        </p>
                        <Link href="/classes" className="inline-link">
                            Browse classes <ArrowRight size={15} />
                        </Link>
                    </div>
                )}
            </div>
        </section>
    );
};

export default FeaturedClasses;
