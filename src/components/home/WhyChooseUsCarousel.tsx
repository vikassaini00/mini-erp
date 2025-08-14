"use client";

import { useState, useEffect } from "react";
import { motion, useMotionValue, useTransform, useSpring } from "framer-motion";
import { Puzzle, Laptop, Globe, BrainCircuit, BarChart, Tv } from "lucide-react";

// --- Data for the Carousel Cards ---
const whyChooseUsData = [
  { icon: Puzzle, title: "Integrated Transformation", description: "Seamlessly blend academic consultancy, digital strategy, and our smart ERP." },
  { icon: Laptop, title: "Smart SaaS ERP", description: "Automate admissions, assessments, and daily operations with custom modules." },
  { icon: Globe, title: "Web & SEO Presence", description: "Design stunning, responsive websites with built-in SEO to boost credibility." },
  { icon: BrainCircuit, title: "NEP-Aligned Consulting", description: "Craft strategies aligned with NEP 2020, including curriculum and faculty development." },
  { icon: Tv, title: "360° Digital Branding", description: "Build your school's digital identity, from logo to content, to keep you relevant." },
  { icon: BarChart, title: "Data-Driven Insights", description: "Our ERP dashboards empower leaders with actionable analytics for long-term growth." },
];

// ✅ 1. CURATED COLOR PALETTE FOR WHITE TEXT
// This color palette uses shades (600-700) that provide high contrast with white text.
// You can easily customize, add, or remove themes here.
const cardThemes = [
  { bg: "bg-blue-600", border: "border-blue-500", iconBg: "bg-white/20", iconColor: "text-white" },
  { bg: "bg-teal-600", border: "border-teal-500", iconBg: "bg-white/20", iconColor: "text-white" },
  { bg: "bg-purple-600", border: "border-purple-500", iconBg: "bg-white/20", iconColor: "text-white" },
  { bg: "bg-rose-600", border: "border-rose-500", iconBg: "bg-white/20", iconColor: "text-white" },
  { bg: "bg-indigo-600", border: "border-indigo-500", iconBg: "bg-white/20", iconColor: "text-white" },
  { bg: "bg-emerald-600", border: "border-emerald-500", iconBg: "bg-white/20", iconColor: "text-white" },
];

// --- Carousel Constants ---
const CARD_COUNT = whyChooseUsData.length;
const CARD_ANGLE = 360 / CARD_COUNT;
const RADIUS = 420; // Controls the size of the ring

// --- Main Carousel Component ---
export function WhyChooseUsCarousel() {
  const [isHovering, setIsHovering] = useState(false);
  const mouseX = useMotionValue(0);
  const [screenWidth, setScreenWidth] = useState(0);

  useEffect(() => {
    // Set initial screen width and add resize listener
    const handleResize = () => setScreenWidth(window.innerWidth);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Framer Motion logic for rotation based on mouse position
  const baseRotate = useTransform(mouseX, [-screenWidth / 2, screenWidth / 2], [-45, 45]);
  const rotateY = useSpring(baseRotate, { stiffness: 200, damping: 50, mass: 0.5 });

  // Effect for continuous auto-rotation when not hovering
  useEffect(() => {
    let animationFrameId: number;
    const animate = () => {
      if (!isHovering) {
        rotateY.set(rotateY.get() + 0.85); // Adjust speed of auto-rotation
      }
      animationFrameId = requestAnimationFrame(animate);
    };
    animationFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isHovering, rotateY]);

  const handleMouseMove = (e: React.MouseEvent) => {
    mouseX.set(e.clientX - screenWidth / 2);
  };

  return (
    <section
      className="w-full py-12 md:py-20 bg-white overflow-hidden"
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <div className="container text-center max-w-3xl mx-auto px-4">
        {/* Text content with animations */}
        <motion.h2 /* ... */ className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl text-gray-900">
          Why Choose Edurachana?
        </motion.h2>
        <motion.h3 /* ... */ className="mt-4 text-xl font-semibold text-gray-700">
          Empowering Your Educational Journey
        </motion.h3>
        <motion.p /* ... */ className="mt-3 text-gray-600 leading-relaxed">
          At Edurachana, we combine innovative technology and expert consultancy to transform your institution’s operations, branding, and growth strategy. Our smart ERP solutions and tailored services are designed to simplify your workflows and boost your school’s digital presence.
        </motion.p>
      </div>

      <div className="relative w-full h-[550px] mt-6" style={{ perspective: "2000px" }}>
        <motion.div
          className="w-full h-full"
          style={{ transformStyle: "preserve-3d", rotateY, translateY: "40px" }}
        >
          {whyChooseUsData.map((card, index) => {
            // ✅ 2. DYNAMICALLY SELECT A THEME FOR EACH CARD
            const theme = cardThemes[index % cardThemes.length];
            return (
              <CarouselCard 
                key={index} 
                card={card} 
                index={index} 
                theme={theme} // Pass the theme as a prop
              />
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

// --- Individual Card Component ---

// Define the props for the card to ensure type safety
interface CarouselCardProps {
  card: typeof whyChooseUsData[0];
  index: number;
  theme: {
    bg: string;
    border: string;
    iconBg: string;
    iconColor: string;
  };
}

const CarouselCard = ({ card, index, theme }: CarouselCardProps) => {
  const Icon = card.icon;
  const cardAngle = index * CARD_ANGLE;
  const transform = `rotateY(${cardAngle}deg) translateZ(${RADIUS}px)`;

  return (
    <motion.div
      className="absolute top-[calc(50%-160px)] left-[calc(50%-135px)]"
      style={{ transform, transformStyle: "preserve-3d" }}
    >
      {/* ✅ 3. APPLY THE DYNAMIC COLOR CLASSES */}
      <div 
        className={`group relative w-[250px] h-[300px] p-6 rounded-2xl border ${theme.border} ${theme.bg} text-white shadow-2xl flex flex-col items-center text-center`} 
      >
        {/* Icon */}
        <div 
          className={`flex items-center justify-center h-14 w-14 rounded-full mb-5 shadow-md ${theme.iconBg} ${theme.iconColor}`}
        >
          <Icon className="h-7 w-7" />
        </div>

        {/* Title */}
        <h3 className="text-lg font-semibold drop-shadow-md">
          {card.title}
        </h3>

        {/* Description */}
        <p className="mt-2 text-sm opacity-90 drop-shadow-sm flex-grow">
          {card.description}
        </p>
      </div>
    </motion.div>
  );
};