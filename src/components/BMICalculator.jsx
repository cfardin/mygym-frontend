// "use client";

// import Link from "next/link";
// import { useState } from "react";

// const getResult = (bmi) => {
//     if (bmi < 18.5) return ["Underweight", "Try strength training, eat balanced meals, consider seeing a doctor."];
//     if (bmi < 25) return ["Healthy", "Keep it up. Mix strength and cardio."];
//     if (bmi < 30) return ["Overweight", "Add regular cardio and strength training. Eat balanced meals."];
//     return ["Obese", "Start low impact: walking, cycling, swimming. Talk to a doctor."];
// };

// const BMICalculator = () => {
//     const [bmi, setBmi] = useState(null);

//     const handleSubmit = (e) => {
//         e.preventDefault();
//         const { height, weight } = Object.fromEntries(new FormData(e.target));
//         setBmi((weight / (height / 100) ** 2).toFixed(1));
//     };

//     const [category, tip] = bmi ? getResult(bmi) : [];

//     return (
//         <section className="mx-auto max-w-md px-5 py-16">
//             <h2 className="mb-5 text-3xl font-bold">
//                 BMI <span className="text-orange-400">Calculator</span>
//             </h2>

//             <form onSubmit={handleSubmit} className="space-y-3">
//                 <input name="height" type="number" min="100" max="250" step="any" required placeholder="Height (cm)" className="input w-full" />
//                 <input name="weight" type="number" min="25" max="300" step="any" required placeholder="Weight (kg)" className="input w-full" />
//                 <button className="btn btn-primary w-full">Calculate</button>
//             </form>

//             {bmi && (
//                 <div className="mt-5 rounded-box bg-base-200 p-5">
//                     <p className="text-3xl font-bold text-orange-400">{bmi}</p>
//                     <p className="font-semibold">{category}</p>
//                     <p className="text-sm text-base-content/70">{tip}</p>
//                     <Link href="/classes" className="link text-sm text-orange-400">Explore classes</Link>
//                 </div>
//             )}

//             <p className="mt-3 text-xs text-base-content/50">Adults only. Estimate, not diagnosis.</p>
//         </section>
//     );
// };

// export default BMICalculator;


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
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    const { height, weight } = Object.fromEntries(new FormData(e.target));
    const h = parseFloat(height);
    const w = parseFloat(weight);

    if (!h || !w) {
      setError("Please enter valid height and weight");
      setBmi(null);
      return;
    }

    if (h < 100 || h > 250) {
      setError("Height must be between 100–250 cm");
      setBmi(null);
      return;
    }

    if (w < 25 || w > 300) {
      setError("Weight must be between 25–300 kg");
      setBmi(null);
      return;
    }

    setBmi((w / (h / 100) ** 2).toFixed(1));
  };

  const [category, tip] = bmi ? getResult(parseFloat(bmi)) : [];

  const getCategoryColor = () => {
    if (!bmi) return "text-base-content";
    if (bmi < 18.5) return "text-info";
    if (bmi < 25) return "text-success";
    if (bmi < 30) return "text-warning";
    return "text-error";
  };

  return (
    <section className="mx-auto max-w-5xl px-5 py-16">
      <div className="text-center mb-10">
        <h2 className="text-4xl font-bold mb-2">
          BMI <span className="text-orange-400">Calculator</span>
        </h2>
        <p className="text-base-content/60 text-sm">
          Quick & simple way to understand your body
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* LEFT CARD - Calculator */}
        <div className="card bg-base-200 shadow-xl">
          <div className="card-body">
            <h3 className="card-title text-xl mb-4">
              Calculate Your BMI
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="form-control">
                <label className="label">
                  <span className="label-text font-medium">Height</span>
                </label>
                <input
                  name="height"
                  type="number"
                  min="100"
                  max="250"
                  step="any"
                  required
                  placeholder="Height (cm)"
                  className="input input-bordered w-full focus:input-primary"
                />
              </div>

              <div className="form-control">
                <label className="label">
                  <span className="label-text font-medium">Weight</span>
                </label>
                <input
                  name="weight"
                  type="number"
                  min="25"
                  max="300"
                  step="any"
                  required
                  placeholder="Weight (kg)"
                  className="input input-bordered w-full focus:input-primary"
                />
              </div>

              {error && (
                <div className="alert alert-error text-sm py-2">
                  <span>{error}</span>
                </div>
              )}

              <button type="submit" className="btn btn-primary w-full">
                Calculate BMI
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT CARD - Result */}
        <div className="card bg-base-200 shadow-xl">
          <div className="card-body">
            {bmi ? (
              <>
                <div className="text-center mb-6">
                  <p className="text-6xl font-bold text-orange-400 mb-2">{bmi}</p>
                  <p className={`text-2xl font-semibold ${getCategoryColor()}`}>
                    {category}
                  </p>
                </div>

                {/* BMI Scale */}
                <div className="w-full bg-base-300 rounded-full h-3 mb-2 relative overflow-hidden">
                  <div
                    className="bg-orange-400 h-3 rounded-full transition-all duration-700"
                    style={{
                      width: `${Math.min((bmi / 40) * 100, 100)}%`
                    }}
                  />
                </div>

                <div className="flex justify-between text-xs text-base-content/50 mb-6 px-1">
                  <span>15</span>
                  <span>18.5</span>
                  <span>25</span>
                  <span>30</span>
                  <span>40</span>
                </div>

                <p className="text-sm text-base-content/70 mb-6 leading-relaxed">
                  {tip}
                </p>

                <Link
                  href="/classes"
                  className="btn btn-outline btn-sm w-full border-orange-400 text-orange-400 hover:bg-orange-400 hover:text-white"
                >
                  Explore Classes →
                </Link>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center py-8">
                <div className="w-16 h-16 rounded-full bg-orange-400/10 flex items-center justify-center mb-4">
                  <svg
                    className="w-8 h-8 text-orange-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-2">
                  Know Your Body Better
                </h3>
                <p className="text-sm text-base-content/60 max-w-xs">
                  Enter your height and weight to instantly see your BMI, category, and personalized fitness tips.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <p className="mt-8 text-xs text-center text-base-content/50">
        Adults only. This is an estimate, not a medical diagnosis.
      </p>
    </section>
  );
};

export default BMICalculator;
