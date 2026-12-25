import { ArrowRight } from "lucide-react";
import Link from "next/link";
import React from "react";

const BecomeTrainer = () => {
    return (
        <section className="section" style={{ paddingTop: 5 }}>
            <div className="section-inner">
                <div className="cta-panel">
                    <div>
                        <p className="eyebrow">SHARE WHAT YOU KNOW</p>
                        <h2>Ready to help someone get stronger?</h2>
                        <p>
                            Bring your experience and energy to the MyGym
                            community as a trainer.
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
    );
};

export default BecomeTrainer;
