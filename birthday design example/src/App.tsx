import React from 'react';
import './styles/sweet16.css';

export default function App() {
  return (
    <div className="sweet16-container">
      {/* Background Decorations */}
      <div className="bg-decoration">
        <div className="bg-stripe-top"></div>
        <div className="bg-stripe-right"></div>
        
        <div className="bg-dots">
          <div className="dot"></div>
          <div className="dot"></div>
        </div>

        <div className="bg-shapes">
          <div className="shape-circle"></div>
          <div className="shape-rect"></div>
          <div className="shape-pill"></div>
        </div>

        <div className="decorative-circles">
          <div className="deco-circle"></div>
          <div className="deco-circle"></div>
        </div>

        <div className="zigzag"></div>
      </div>

      {/* Header */}
      <header className="header-nav">
        <div className="logo">
          <div className="logo-icon">
            <div className="logo-petal"></div>
            <div className="logo-petal"></div>
            <div className="logo-petal"></div>
          </div>
          <span className="logo-text">Alessa Sweet16</span>
        </div>
        <nav>
          <ul className="nav-menu">
            <li><a href="#home">Home</a></li>
            <li><a href="#about">About</a></li>
            <li><a href="#contact">Contact</a></li>
          </ul>
        </nav>
      </header>

      {/* Main Content */}
      <main className="main-content">
        <div className="content-left">
          <h1 className="main-title">
            Alessa's Sweet 16 Birthday
          </h1>
          
          <p className="description">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Quis ipsum suspendisse ultrices gravida.
          </p>

          <button className="cta-button">Know More</button>

          <div className="event-details">
            <div className="detail-item">JULY, 15TH 2022</div>
            <div className="detail-item">0244 MONROE AVENUE, FLORIDA</div>
          </div>
        </div>

        <div className="content-right">
          {/* Decorative rays */}
          <div className="rays">
            <div className="ray"></div>
            <div className="ray"></div>
            <div className="ray"></div>
          </div>

          {/* Image Frame */}
          <div className="image-frame">
            <img 
              src="https://images.unsplash.com/photo-1596624105785-1a6bdabbdba7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx5b3VuZyUyMHdvbWFuJTIwcG9ydHJhaXQlMjBjYXN1YWx8ZW58MXx8fHwxNzYxOTI3NTY5fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
              alt="Birthday celebration"
            />
          </div>

          {/* Stickers */}
          <div className="sticker sticker-super">
            SUPER!
          </div>

          <div className="sticker sticker-celebrate">
            <div className="celebrate-inner">
              <div className="celebrate-emoji">🎂</div>
              <div className="celebrate-text">Celebrate Alessa's Birthday</div>
            </div>
          </div>

          <div className="sticker sticker-wow">
            <div className="wow-inner">
              <div className="wow-text">WOW</div>
              <div className="wow-subtitle">SWEET 16 // SWEET 16</div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
