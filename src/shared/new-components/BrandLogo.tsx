import './BrandLogo.css';

interface BrandLogoProps {
  variant?: 'horizontal' | 'stacked';
  className?: string;
  onClick?: () => void;
}

export default function BrandLogo({
  variant = 'horizontal',
  className = '',
  onClick,
}: BrandLogoProps) {
  return (
    <div
      className={`brand-logo brand-logo-${variant}${onClick ? ' brand-logo-clickable' : ''} ${className}`}
      onClick={onClick}
    >
      <img
        src="/images/Octagon.png"
        alt="DAVV logo"
        className="brand-logo-symbol"
      />
      <div className="brand-logo-text">
        <span className="brand-logo-title">DAVV</span>
        <span className="brand-logo-subtitle">Devi Ahilya Vishwavidyalaya</span>
      </div>
    </div>
  );
}
