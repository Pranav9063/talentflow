import React from 'react';
import { Link, useLocation } from 'react-router-dom';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();

  const navigation = [
    { name: 'Jobs', href: '/jobs', current: location.pathname.startsWith('/jobs'), icon: '💼' },
    { name: 'Candidates', href: '/candidates', current: location.pathname.startsWith('/candidates'), icon: '👥' },
    { name: 'Pipeline', href: '/pipeline', current: location.pathname.startsWith('/pipeline'), icon: '📊' },
    { name: 'Interviews', href: '/interviews', current: location.pathname.startsWith('/interviews'), icon: '📅' },
  ];

  return (
    <div style={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      {/* Header */}
      <header style={{
        background: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
        position: 'sticky',
        top: 0,
        zIndex: 50
      }}>
        <div style={{ 
          maxWidth: '1280px', 
          margin: '0 auto', 
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: '80px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div className="animate-float hover-lift" style={{
              width: '48px',
              height: '48px',
              background: 'linear-gradient(135deg, #667eea, #764ba2)',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '24px',
              color: 'white',
              fontWeight: 'bold',
              boxShadow: '0 4px 16px rgba(102, 126, 234, 0.3)',
              cursor: 'pointer'
            }}>
              T
            </div>
            <h1 className="animated-gradient-text" style={{ 
              fontSize: '28px', 
              fontWeight: '800', 
              margin: 0
            }}>
              TalentFlow
            </h1>
          </div>
          
          <nav style={{ display: 'flex', gap: '8px' }}>
            {navigation.map((item, index) => (
              <Link
                key={item.name}
                to={item.href}
                className={`animate-slide-in-right animate-stagger-${Math.min(index + 1, 5)} hover-lift micro-bounce`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '12px 20px',
                  borderRadius: '12px',
                  textDecoration: 'none',
                  fontSize: '16px',
                  fontWeight: '600',
                  transition: 'all 0.3s ease',
                  background: item.current 
                    ? 'linear-gradient(135deg, #667eea, #764ba2)'
                    : 'transparent',
                  color: item.current ? 'white' : '#4a5568',
                  boxShadow: item.current 
                    ? '0 4px 16px rgba(102, 126, 234, 0.3)'
                    : 'none',
                  position: 'relative',
                  overflow: 'hidden'
                }}
                onMouseEnter={(e) => {
                  if (!item.current) {
                    e.currentTarget.style.background = 'rgba(102, 126, 234, 0.1)';
                    e.currentTarget.style.color = '#667eea';
                    e.currentTarget.style.transform = 'translateY(-2px) scale(1.02)';
                    e.currentTarget.style.boxShadow = '0 6px 20px rgba(102, 126, 234, 0.2)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!item.current) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = '#4a5568';
                    e.currentTarget.style.transform = 'translateY(0) scale(1)';
                    e.currentTarget.style.boxShadow = 'none';
                  }
                }}
              >
                <span style={{ 
                  fontSize: '18px',
                  display: 'inline-block',
                  animation: item.current ? 'pulse 2s ease-in-out infinite' : 'none'
                }}>
                  {item.icon}
                </span>
                {item.name}
                {item.current && (
                  <div style={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    height: '3px',
                    background: 'rgba(255, 255, 255, 0.8)',
                    borderRadius: '3px 3px 0 0',
                    animation: 'slideInLeft 0.5s ease-out'
                  }} />
                )}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main style={{
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '32px 24px',
        minHeight: 'calc(100vh - 80px)'
      }}>
        <div className="animate-fade-in" style={{
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(10px)',
          borderRadius: '20px',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          minHeight: '600px',
          padding: '32px',
          transition: 'all 0.3s ease'
        }}>
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
