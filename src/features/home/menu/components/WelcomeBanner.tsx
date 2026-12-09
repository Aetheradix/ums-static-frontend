import React from 'react';
import '../styles/menu.css';

const WelcomeBanner: React.FC = () => (
  <section className="welcome-banner">
    <img
      src="/images/davv-welcome-banner.jpg"
      className="welcome-banner-img"
      alt="Devi Ahilya Vishwavidyalaya, Indore"
    />
  </section>
);

export default WelcomeBanner;
