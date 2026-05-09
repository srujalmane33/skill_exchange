import { Link } from 'react-router-dom';

const partnerNames = ['Design', 'Code', 'Music', 'Language', 'Data', 'Fitness'];

const Home = () => {
  return (
    <main className="home-page animate-fade-in">
      <section className="home-hero">
        <div className="hero-media" aria-hidden="true">
          <img src="/chat-app-preview.png" alt="" />
        </div>

        <div className="hero-telemetry hero-telemetry-left" aria-hidden="true">
          <span>01</span>
          <span>match</span>
          <span>0.8s</span>
        </div>
        <div className="hero-telemetry hero-telemetry-right" aria-hidden="true">
          <span>1000+</span>
          <span>sessions</span>
          <span>live</span>
        </div>

        <div className="container hero-content">
          <p className="section-kicker">Peer skill exchange</p>
          <h1>SkillExchange</h1>
          <p className="hero-lede">
            Trade what you know for what you want to learn. Discover people with complementary skills,
            send exchange requests, and unlock focused chat once both sides agree.
          </p>
          <div className="hero-actions">
            <Link to="/register" className="btn btn-primary">
              Start exchanging
            </Link>
            <Link to="/explore" className="btn btn-secondary">
              Explore skills
            </Link>
          </div>
        </div>

        <div className="hero-stat-row container" aria-label="SkillExchange platform metrics">
          <div>
            <strong>Real-time</strong>
            <span>presence</span>
          </div>
          <div>
            <strong>Matched</strong>
            <span>requests</span>
          </div>
          <div>
            <strong>Private</strong>
            <span>chat unlocks</span>
          </div>
          <div>
            <strong>XP</strong>
            <span>reputation</span>
          </div>
        </div>
      </section>

      <section className="trust-band">
        <div className="container trust-track">
          <span>Exchange paths</span>
          {partnerNames.map((name) => (
            <strong key={name}>{name}</strong>
          ))}
        </div>
      </section>

      <section className="container editorial-section">
        <div className="section-heading">
          <p className="section-kicker">The mission</p>
          <h2>You should be able to learn without paying cash for every step.</h2>
        </div>
        <p className="section-copy">
          SkillExchange turns idle expertise into a practical network: offer your strengths, name the
          skills you want, and let the platform surface people who can make the exchange useful for both sides.
        </p>
      </section>

      <section className="container feature-grid problem-grid">
        <article className="glass-card feature-card">
          <span className="feature-index">01</span>
          <h3>Smart Matchmaking</h3>
          <p>
            Find users who want what you teach and can teach what you want. Less searching, more useful introductions.
          </p>
        </article>

        <article className="glass-card feature-card">
          <span className="feature-index">02</span>
          <h3>Exchange Requests</h3>
          <p>
            Keep contact controlled until both people accept. Every new connection starts with a clear request.
          </p>
        </article>

        <article className="glass-card feature-card">
          <span className="feature-index">03</span>
          <h3>Live Skill Chat</h3>
          <p>
            Accepted friends get a focused real-time chat space so lessons, links, and next steps stay together.
          </p>
        </article>
      </section>

      <section className="container console-section">
        <div className="console-copy">
          <p className="section-kicker">How it works</p>
          <h2>Deploy your skills as an exchange layer.</h2>
          <p>
            Build a profile, publish what you offer, add what you want, then review the matches generated
            around your learning intent.
          </p>
        </div>

        <div className="console-panel">
          <div className="console-header">
            <span>Live Exchange Console</span>
            <strong>ACTIVE</strong>
          </div>
          <div className="console-grid">
            <div>
              <span>Requests</span>
              <strong>24</strong>
            </div>
            <div>
              <span>Match rate</span>
              <strong>87%</strong>
            </div>
            <div>
              <span>Sessions</span>
              <strong>128</strong>
            </div>
            <div>
              <span>Avg reply</span>
              <strong>4m</strong>
            </div>
          </div>
          <div className="console-table">
            <div><span>React</span><strong>UI Design</strong><em>matched</em></div>
            <div><span>Spanish</span><strong>Guitar</strong><em>pending</em></div>
            <div><span>Python</span><strong>Public Speaking</strong><em>live</em></div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Home;
