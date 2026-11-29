import { useState, useEffect, useRef, useCallback } from "react";
import { AnimatePresence } from "framer-motion";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import TechMarquee from "./components/TechMarquee";
import About from "./components/About";
import Skills from "./components/Skills";
import Projects from "./components/Projects";
import Experience from "./components/Experience";
import Research from "./components/Research";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import SocialSidebar from "./components/SocialSidebar";
import CustomCursor from "./components/CustomCursor";
import Splash from "./components/Splash";
import "./App.css";

function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const appRef = useRef(null);
  const finishSplash = useCallback(() => setShowSplash(false), []);

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({
        x: e.clientX,
        y: e.clientY,
      });
      setIsHovering(true);
    };

    const handleMouseLeave = () => {
      setIsHovering(false);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  return (
    <div className="app" ref={appRef}>
      <div className="app-background" />

      <div className="grid-pattern-global" />

      <div
        className="dark-overlay"
        style={{
          background: `radial-gradient(circle at ${mousePosition.x}px ${mousePosition.y}px, 
            transparent 0%, 
            rgba(6, 6, 14, 0.85) 35%, 
            rgba(6, 6, 14, 0.95) 60%, 
            #06060e 100%)`,
          opacity: 1,
          transition: "background 0.15s ease-out",
        }}
      />

      <div
        className="global-spotlight"
        style={{
          background: `radial-gradient(circle at ${mousePosition.x}px ${mousePosition.y}px, 
            rgba(186, 128, 255, 0.25) 0%, 
            rgba(186, 128, 255, 0.12) 15%, 
            rgba(186, 128, 255, 0.04) 30%, 
            transparent 55%)`,
          opacity: isHovering ? 1 : 0,
          transition: "opacity 0.4s ease",
        }}
      />

      <div
        className="global-spotlight-secondary"
        style={{
          background: `radial-gradient(circle at ${mousePosition.x}px ${mousePosition.y}px, 
            rgba(186, 128, 255, 0.12) 0%, 
            rgba(186, 128, 255, 0.04) 25%, 
            transparent 50%)`,
          opacity: isHovering ? 1 : 0,
          transition: "opacity 0.4s ease",
        }}
      />

      <div className="orb-global orb-global-1" />
      <div className="orb-global orb-global-2" />
      <div className="orb-global orb-global-3" />

      <AnimatePresence>
        {showSplash && <Splash key="splash" onFinish={finishSplash} />}
      </AnimatePresence>

      <CustomCursor />
      <Navbar />
      <SocialSidebar />
      <Hero />
      <TechMarquee />
      <About />
      <Skills />
      <Experience />
      <Projects />
      <Research />
      <Contact />
      <Footer />
    </div>
  );
}

export default App;
