import { motion } from "framer-motion";
import PortfolioContent from "../data/PortfolioContent";
import leetcodeLogo from "../assets/logo/leedcode.png";
import "../styles/ProblemSolving.css";

export default function ProblemSolving() {
  const { problemSolving } = PortfolioContent;

  return (
    <motion.article
      className="practice-card"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55 }}
      viewport={{ once: true }}
    >
      <div className="practice-total">
        <div className="practice-heading">
          <img
            className="practice-logo"
            src={leetcodeLogo}
            alt=""
          />
          <span className="practice-kicker">LeetCode</span>
        </div>
        <span className="practice-total-number">{problemSolving.solved}</span>
        <span className="practice-total-label">Problems solved</span>
        <a
          className="practice-link"
          href={problemSolving.profileUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          View LeetCode profile
        </a>
      </div>

      <div className="practice-bars">
        {problemSolving.difficulties.map((item) => (
          <div key={item.label} className="practice-bar">
            <div className="practice-bar-top">
              <span>{item.label}</span>
              <span>{item.percent}%</span>
            </div>
            <div className="practice-bar-track">
              <motion.div
                className={`practice-bar-fill practice-bar-${item.label.toLowerCase()}`}
                initial={{ width: 0 }}
                whileInView={{ width: `${item.percent}%` }}
                transition={{ duration: 0.9, delay: 0.15 }}
                viewport={{ once: true }}
              />
            </div>
          </div>
        ))}
      </div>
    </motion.article>
  );
}
