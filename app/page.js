import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import {
  featuresData,
  howItWorksData,
} from "@/data/landing";
import HeroSection from "@/components/hero";

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-slate-50 to-white text-slate-900">
      {/* Hero Section */}
      <HeroSection />

      {/* Features Section */}
      <section id="features" className="py-16 sm:py-24 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-white via-slate-50 to-white" />
        <div className="container mx-auto px-4 relative">
          <div className="max-w-3xl mx-auto text-center mb-14">
            <p className="text-sm font-semibold tracking-wide text-slate-500 uppercase">
              Powerful features
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold mt-2">
              Everything you need to manage your finances
            </h2>
            <p className="text-slate-600 mt-4">
              Plan, track, and optimize with intelligent insights designed for
              modern money management.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8">
            {featuresData.map((feature, index) => (
              <Card
                className="group relative overflow-hidden border-slate-200/80 bg-white/90 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-sky-200 hover:shadow-xl"
                key={index}
              >
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-sky-300 via-blue-400 to-sky-200" />
                <div className="pointer-events-none absolute -top-20 right-0 h-28 w-28 rounded-full bg-sky-100/70 blur-2xl transition group-hover:bg-sky-200/60" />
                <CardContent className="space-y-4 pt-6">
                  <div className="h-12 w-12 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center transition group-hover:bg-sky-100 group-hover:text-sky-700">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-semibold text-slate-900">
                    {feature.title}
                  </h3>
                  <p className="text-slate-600 leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 sm:py-24 bg-slate-50 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-slate-50 via-white to-slate-50" />
        <div className="container mx-auto px-4 relative">
          <div className="max-w-3xl mx-auto text-center mb-14">
            <p className="text-sm font-semibold tracking-wide text-slate-500 uppercase">
              Simple steps
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold mt-2">How It Works</h2>
            <p className="text-slate-600 mt-4">
              Get set up in minutes and let Financius guide your decisions with
              clarity and confidence.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
            {howItWorksData.map((step, index) => (
              <div
                key={index}
                className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm transition duration-300 hover:-translate-y-1 hover:border-sky-200 hover:shadow-xl"
              >
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-sky-300 via-blue-400 to-sky-200" />
                <div className="pointer-events-none absolute -top-16 right-0 h-24 w-24 rounded-full bg-sky-100/70 blur-2xl transition group-hover:bg-sky-200/60" />
                <div className="flex items-center justify-center mx-auto mb-6 h-14 w-14 rounded-full bg-sky-50 text-sky-600 transition group-hover:bg-sky-100 group-hover:text-sky-700">
                  {step.icon}
                </div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Step {index + 1}
                </p>
                <h3 className="text-xl font-semibold mt-2 mb-3">
                  {step.title}
                </h3>
                <p className="text-slate-600 leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
