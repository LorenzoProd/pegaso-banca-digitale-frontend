
import React from 'react';

const PortfolioTable = ({ portfolio, onSellClick }) => {
  if (!portfolio || portfolio.length === 0) {
    return (
      <div className="alert alert-info bg-transparent border-info text-info">
        Non hai investimenti attivi. Inizia dalla sezione "Acquisto Rapido"!
      </div>
    );
  }

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(value);
  };

  const calculatePerformance = (currentPrice, avgBuyPrice) => {
    if (!avgBuyPrice || avgBuyPrice === 0) return 0;
    return ((currentPrice - avgBuyPrice) / avgBuyPrice) * 100;
  };

  return (
    <div className="table-responsive">
      <h3 className="h5 mb-3">Il Tuo Portafoglio</h3>
      <table className="table table-dark table-hover align-middle">
        <thead>
          <tr>
            <th>Titolo</th>
            <th className="text-end">Quantità</th>
            <th className="text-end">Valore Totale</th>
            <th className="text-end">Performance</th>
            <th className="text-end">Azioni</th>
          </tr>
        </thead>
        <tbody>
          {portfolio.map((item, index) => {
            const performance = calculatePerformance(item.current_price, item.average_buy_price);
            const isPositive = performance >= 0;
            
            return (
              <tr key={index}>
                <td>
                  <div className="fw-bold text-light">{item.symbol}</div>
                  <div className="small text-muted">{item.name}</div>
                </td>
                <td className="text-end text-light">{item.quantity}</td>
                <td className="text-end fw-bold text-light">{formatCurrency(item.current_value)}</td>
                <td className={`text-end fw-bold ${isPositive ? 'text-success' : 'text-danger'}`}>
                  {isPositive ? '+' : ''}{performance.toFixed(2)}%
                </td>
                <td className="text-end">
                  <button 
                    className="btn btn-danger btn-sm"
                    onClick={() => onSellClick(item)}
                  >
                    Vendi
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default PortfolioTable;
