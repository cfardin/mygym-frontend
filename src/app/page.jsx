"use client";


import { SiteFooter, SiteHeader } from "@/src/components/SiteShell";
import HeroBanner from "@/src/components/HeroBanner";
import Classes from "@/src/components/FeaturedClasses";
import BMICalculator from "@/src/components/BMICalculator";
import CategorySection from "@/src/components/CategorySection";
import GymFeatures from "@/src/components/GymSection";
import Posts from "../components/Posts";
import BecomeTrainer from "../components/BecomeTrainer";



export default function HomePage() {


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
