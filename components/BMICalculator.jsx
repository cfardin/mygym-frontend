"use client";

import Link from "next/link";
import { useState } from "react";

const getResult = (bmi) => {
    if (bmi < 18.5) return ["Underweight", "Try strength training, eat balanced meals, consider seeing a doctor."];
    if (bmi < 25) return ["Healthy", "Keep it up. Mix strength and cardio."];
    if (bmi < 30) return ["Overweight", "Add regular cardio and strength training. Eat balanced meals."];
    return ["Obese", "Start low impact: walking, cycling, swimming. Talk to a doctor."];
};

const BMICalculator = () => {
    const [bmi, setBmi] = useState(null);

    const handleSubmit = (e) => {
        e.preventDefault();
        const { height, weight } = Object.fromEntries(new FormData(e.target));
        setBmi((weight / (height / 100) ** 2).toFixed(1));
    };

    const [category, tip] = bmi ? getResult(bmi) : [];

    return (
        <section className="mx-auto max-w-md px-5 py-16">
            <h2 className="mb-5 text-3xl font-bold">
                BMI <span className="text-orange-400">Calculator</span>
            </h2>

            <form onSubmit={handleSubmit} className="space-y-3">
                <input name="height" type="number" min="100" max="250" step="any" required placeholder="Height (cm)" className="input w-full" />
                <input name="weight" type="number" min="25" max="300" step="any" required placeholder="Weight (kg)" className="input w-full" />
                <button className="btn btn-primary w-full">Calculate</button>
            </form>

            {bmi && (
                <div className="mt-5 rounded-box bg-base-200 p-5">
                    <p className="text-3xl font-bold text-orange-400">{bmi}</p>
                    <p className="font-semibold">{category}</p>
                    <p className="text-sm text-base-content/70">{tip}</p>
                    <Link href="/classes" className="link text-sm text-orange-400">Explore classes</Link>
                </div>
            )}

            <p className="mt-3 text-xs text-base-content/50">Adults only. Estimate, not diagnosis.</p>
        </section>
    );
};

export default BMICalculator;