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
import PostCard from "@/src/components/PostCard";
import { SiteFooter, SiteHeader } from "@/src/components/SiteShell";
import HeroBanner from "@/src/components/HeroBanner";
import Classes from "@/src/components/FeaturedClasses";
import BMICalculator from "@/src/components/BMICalculator";
import CategorySection from "@/src/components/CategorySection";
import GymFeatures from "@/src/components/GymSection";
import Posts from "../components/Posts";
import BecomeTrainer from "../components/BecomeTrainer";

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




                {/* post section */}
                <Posts></Posts>


                <BecomeTrainer></BecomeTrainer>
                
            </main>
            <SiteFooter />
        </>
    );
}
