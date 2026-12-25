"use client";

import { Dumbbell, HeartPulse, Sparkles, Users } from "lucide-react";





const GymSection = () => {


    return (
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
    );
};

export default GymSection;
