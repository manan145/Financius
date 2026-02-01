"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const HeroSection = () => {
  const imageRef = useRef(null);

  useEffect(() => {
    const imageElement = imageRef.current;

    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      const scrollThreshold = 100;

      if (scrollPosition > scrollThreshold) {
        imageElement.classList.add("scrolled");
      } else {
        imageElement.classList.remove("scrolled");
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <section className="pt-36 pb-20 px-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-sky-50 via-white to-white" />
      <div className="absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-sky-200/40 blur-3xl" />
      <div className="container mx-auto text-center relative">
        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-4 py-2 text-xs font-semibold text-slate-600 shadow-sm">
          Financius · Smart Financial Coach
        </div>
        <h1 className="text-4xl sm:text-5xl md:text-7xl lg:text-[88px] leading-tight pb-6 mt-6 font-bold text-slate-900">
          Build clarity. <span className="text-sky-600">Grow wealth.</span>
          <br />
          Make smarter money moves.
        </h1>
        <p className="text-lg sm:text-xl text-slate-600 mb-10 max-w-2xl mx-auto">
          Financius brings your accounts, budgets, and insights together in one
          intelligent dashboard so you can plan, track, and optimize with
          confidence.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Link href="/dashboard">
            <Button size="lg" className="px-8 shadow-md">
              Start for free
            </Button>
          </Link>
          <Link
            href="https://drive.google.com/file/d/14UE_67trlIy0HLKqjUG3_QOnFynzW2di/view?usp=sharing"
            target="_blank"
            rel="noreferrer"
          >
            <Button
              size="lg"
              variant="outline"
              className="px-8 border-slate-300"
            >
              See it in action
            </Button>
          </Link>
        </div>
        <div className="hero-image-wrapper mt-12 md:mt-14">
          <div ref={imageRef} className="hero-image">
            <Image
              src="/banner.png"
              width={1280}
              height={720}
              alt="Dashboard Preview"
              className="rounded-2xl shadow-2xl border border-slate-200 mx-auto"
              priority
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
