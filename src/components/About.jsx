import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import PortfolioContent from "../data/PortfolioContent";
import profileImage from "../assets/images/photo.png";
import "../styles/About.css";

export default function About() {
  const { about } = PortfolioContent;
  const awardImages = about.award?.images ?? [];
  const [awardIndex, setAwardIndex] = useState(0);

  useEffect(() => {
    if (awardImages.length < 2) return undefined;

    const timer = window.setInterval(() => {
      setAwardIndex((current) => (current + 1) % awardImages.length);
    }, 7000);

    return () => window.clearInterval(timer);
  }, [awardImages.length]);

  return (
    <section className="about" id="about">
      <div className="about-container">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="about-header"
        >
          <span className="section-tag">{about.tag}</span>

          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            viewport={{ once: true }}
            className="about-profile"
          >
            <motion.div
              className="profile-image-wrapper"
              whileHover={{ scale: 1.1, y: -12 }}
              transition={{ type: "spring", stiffness: 320, damping: 18 }}
            >
              <div className="profile-glow" />
              <div className="profile-ring" />
              <img
                src={profileImage}
                alt="Alif Hossain Talha"
                className="profile-image"
              />
            </motion.div>
          </motion.div>

          <h2 className="section-title">
            {about.title}{" "}
            <span className="highlight">{about.titleHighlight}</span>
          </h2>
        </motion.div>

        <div className="about-grid">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
            className="about-content"
          >
            {about.paragraphs.map((paragraph, index) => (
              <p key={index} className="about-text">
                {paragraph}
              </p>
            ))}

            <div className="about-stats">
              {about.stats.map((stat, index) => (
                <div key={index} className="about-stat">
                  <span className="stat-number">{stat.number}</span>
                  <span className="stat-label">{stat.label}</span>
                </div>
              ))}
            </div>

          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            viewport={{ once: true }}
            className="skills-container"
          >
            {about.skills.map((skill, index) => (
              <div key={index} className="skill-item">
                <div className="skill-header">
                  <span className="skill-name">{skill.name}</span>
                  <span className="skill-percentage">{skill.level}%</span>
                </div>
                <div className="skill-bar">
                  <motion.div
                    className="skill-progress"
                    initial={{ width: 0 }}
                    whileInView={{ width: `${skill.level}%` }}
                    transition={{ duration: 1, delay: 0.3 + index * 0.1 }}
                    viewport={{ once: true }}
                  />
                </div>
              </div>
            ))}
          </motion.div>
        </div>

        {about.award && (
          <motion.article
            className="about-award"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            viewport={{ once: true }}
          >
            <figure className="about-award-frame">
              {awardImages.map((image, imageIndex) =>
                imageIndex === awardIndex ? null : (
                  <img
                    key={`${image.src}-preload`}
                    src={image.src}
                    alt=""
                    hidden
                  />
                ),
              )}
              {awardImages[awardIndex] && (
                <img
                  key={awardImages[awardIndex].src}
                  className="about-award-photo"
                  src={awardImages[awardIndex].src}
                  alt={awardImages[awardIndex].alt}
                  style={{ objectPosition: awardImages[awardIndex].position }}
                />
              )}
            </figure>
            <div className="about-award-copy">
              <span className="about-award-kicker">{about.award.kicker}</span>
              <h3 className="about-award-title">{about.award.title}</h3>
              <p className="about-award-honor">{about.award.honor}</p>
              <p className="about-award-text">{about.award.description}</p>
              <p className="about-award-place">{about.award.place}</p>
            </div>
          </motion.article>
        )}
      </div>
    </section>
  );
}
