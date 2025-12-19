
import React from 'react';

const AccountBalance = ({ account }) => {
  if (!account) {
    return <p className="text-center text-muted">Caricamento dati conto...</p>;
  }

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(value);
  };

  const balance = parseFloat(account.balance);
  const portfolioValue = parseFloat(account.total_portfolio_value || 0);
  const totalWealth = balance + portfolioValue;
  const portfolioVariation = account.portfolio_variation || { value: 0, percentage: 0 };

  const renderVariation = (variation) => {
    if (!variation || variation.value === 0) return <small className="text-muted">-</small>;
    
    const isPositive = variation.value >= 0;
    const colorClass = isPositive ? 'text-success' : 'text-danger';
    const icon = isPositive ? '▲' : '▼';
    
    return (
      <small className={`fw-bold ${colorClass}`}>
        {icon} {formatCurrency(variation.value)} ({variation.percentage.toFixed(2)}%)
      </small>
    );
  };

  const StatCard = ({ title, value, variation, main, colorClass = 'text-white' }) => (
    <div className={`p-3 rounded h-100 ${main ? 'bg-dark bg-opacity-50' : 'bg-dark bg-opacity-25'}`}>
      <p className="text-muted mb-1">{title}</p>
      <h3 className={`fw-bold mb-0 ${colorClass}`}>{formatCurrency(value)}</h3>
      {variation && renderVariation(variation)}
    </div>
  );

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0 h4">Panoramica Patrimonio</h2>
        <span className="badge bg-dark font-monospace">{account.iban}</span>
      </div>
      
      <div className="row g-3">
        <div className="col-md-4">
          <StatCard title="Saldo Disponibile" value={balance} />
        </div>
        <div className="col-md-4">
          <StatCard title="Valore Portafoglio" value={portfolioValue} variation={portfolioVariation} colorClass="text-info" />
        </div>
        <div className="col-md-4">
          <StatCard title="Patrimonio Totale" value={totalWealth} variation={portfolioVariation} main colorClass="text-success" />
        </div>
      </div>
    </div>
  );
};

export default AccountBalance;
